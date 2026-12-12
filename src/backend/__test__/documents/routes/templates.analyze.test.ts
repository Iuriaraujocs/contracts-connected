import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import request from 'supertest'
import { MAX_DOCX_UPLOAD_BYTES } from '../../../modules/documents/constants.js'
import { closeDb, getDb, resetDbForTests } from '../../../shared/db/connection.js'
import { suggestionsOutputSchema } from '../../../modules/ai/schemas/suggestions.js'
import { buildMinimalDocxWithPlainText } from '../../helpers/build-docx.js'
import { MAX_EXTRACTED_TEXT_LENGTH } from '../../../modules/ai/services/analyze.service.js'
import {
  mockExtractPlainText,
  resetSuperDocRuntimeMock,
} from '../../setup-mocks.js'
import { createTestApp } from '../../helpers/create-test-app.js'
import type { Analysis } from '../../../modules/documents/ports/analysis.js'
import {
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const docxFixtures = [
  'subcontract-gulfstream-mechanical.docx',
  'subcontract-summit-ridge-electric.docx',
  'subcontract-palmetto-drywall.docx',
]

function templateCount(): number {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS count FROM template')
    .get() as { count: number }
  return row.count
}

describe('POST /templates/analyze', () => {
  beforeEach(() => {
    resetSuperDocRuntimeMock()
  })

  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-templates-analyze-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  afterEach(() => {
    resetSuperDocRuntimeMock()
  })

  it.each(docxFixtures)(
    'returns suggestions for fixture %s without persisting templates',
    async (fileName) => {
      const before = templateCount()
      const buffer = readFileSync(join(repoRoot, 'docs', fileName))
      const app = createTestApp()

      const res = await request(app)
        .post('/templates/analyze')
        .field('provider', 'demo')
        .attach('file', buffer, fileName)

      expect(res.status).toBe(200)
      expect(() => suggestionsOutputSchema.parse(res.body)).not.toThrow()
      expect(res.body.standIn).toBe(false)
      expect(templateCount()).toBe(before)
    },
  )

  it('returns standIn true for demo with an unknown original file name', async () => {
    const before = templateCount()
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const app = createTestApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'my-own-subcontract.docx')

    expect(res.status).toBe(200)
    expect(res.body.standIn).toBe(true)
    expect(res.body.suggestions.length).toBeGreaterThanOrEqual(1)
    expect(templateCount()).toBe(before)
  })

  it('returns validation_error for an invalid provider', async () => {
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const app = createTestApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'xyz')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('rejects uploads above 2 MB without calling Analysis', async () => {
    const analyze = vi.fn()
    const analysis: Analysis = {
      analyze,
      suggestField: vi.fn(),
    }
    const buffer = Buffer.alloc(MAX_DOCX_UPLOAD_BYTES + 1, 1)
    const app = createTestApp({ analysis })

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'large.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
    expect(analyze).not.toHaveBeenCalled()
  })

  it('returns provider_unavailable when Analysis fails', async () => {
    const before = templateCount()
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const analysis: Analysis = {
      analyze: vi.fn().mockRejectedValue(
        new ProviderUnavailableError(
          'The analysis provider could not produce a valid response.',
        ),
      ),
      suggestField: vi.fn(),
    }
    const app = createTestApp({ analysis })

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })

  it('returns validation_error when Analysis throws ValidationError', async () => {
    const analysis: Analysis = {
      analyze: vi
        .fn()
        .mockRejectedValue(new ValidationError('custom validation message')),
      suggestField: vi.fn(),
    }
    const docx = buildMinimalDocxWithPlainText('ignored')
    const app = createTestApp({ analysis })

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', docx, 'long.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
    expect(res.body.error.message).toBe('custom validation message')
  })

  it('rejects extracted text above 8000 characters', async () => {
    const before = templateCount()
    const longText = 'A'.repeat(MAX_EXTRACTED_TEXT_LENGTH + 1)
    mockExtractPlainText(async () => longText)
    const docx = buildMinimalDocxWithPlainText('ignored')
    const app = createTestApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', docx, 'long.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })

  it('rejects non-DOCX bytes as file_unreadable', async () => {
    const analyze = vi.fn()
    mockExtractPlainText(async () => {
      throw new Error('extraction failed')
    })
    const app = createTestApp({
      analysis: { analyze, suggestField: vi.fn() },
    })

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', Buffer.from('not-a-zip'), 'evil.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
    expect(analyze).not.toHaveBeenCalled()
  })

  it('returns file_unreadable when the file field is missing', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
  })

  it('returns provider_unavailable for gemini with a valid DOCX', async () => {
    const before = templateCount()
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const app = createTestApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'gemini')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })
})