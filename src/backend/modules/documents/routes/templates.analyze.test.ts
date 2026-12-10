import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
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
import { createApp, bootstrapServices } from '../../../app.js'
import * as aiModule from '../../ai/index.js'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import { closeDb, getDb, resetDbForTests } from '../db/connection.js'
import { suggestionsOutputSchema } from '../../ai/schemas/suggestions.js'
import { createTemplatesRouter } from './templates.js'
import { buildMinimalDocxWithPlainText } from '../test-helpers/build-docx.js'
import { MAX_EXTRACTED_TEXT_LENGTH } from '../../ai/services/analyze.js'
import {
  resetSuperDocRuntimeMock,
  withSuperDocTextFromBufferMock,
} from '../../../test/setup-mocks.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const docxFixtures = [
  'subcontract-gulfstream-mechanical.docx',
  'subcontract-summit-ridge-electric.docx',
  'subcontract-palmetto-drywall.docx',
]

function templateCount(): number {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS count FROM template')
    .get() as {
    count: number
  }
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
    bootstrapServices()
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
      const app = createApp()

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
    const app = createApp()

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
    const app = createApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'xyz')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('rejects uploads above 2 MB without calling the facade', async () => {
    const spy = vi.spyOn(aiModule, 'analyzeDocumentFacade')
    const buffer = Buffer.alloc(MAX_DOCX_UPLOAD_BYTES + 1, 1)
    const app = createApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'large.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('returns provider_unavailable when the facade fails', async () => {
    const before = templateCount()
    const buffer = readFileSync(
      join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
    )
    const app = express()
    app.use(
      '/templates',
      createTemplatesRouter({
        analyze: vi.fn().mockResolvedValue({
          ok: false,
          status: 422,
          body: {
            error: {
              code: 'provider_unavailable',
              message:
                'The analysis provider could not produce a valid response.',
            },
          },
        }),
        extractText: vi.fn().mockResolvedValue('Contract body text'),
      }),
    )

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })

  it('rejects extracted text above 8000 characters', async () => {
    const before = templateCount()
    const longText = 'A'.repeat(MAX_EXTRACTED_TEXT_LENGTH + 1)
    withSuperDocTextFromBufferMock.mockImplementationOnce(
      async (_buffer, readText) => readText(async () => longText),
    )
    const docx = buildMinimalDocxWithPlainText('ignored')
    const app = createApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', docx, 'long.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })

  it('rejects non-DOCX bytes as file_unreadable', async () => {
    const spy = vi.spyOn(aiModule, 'analyzeDocumentFacade')
    withSuperDocTextFromBufferMock.mockImplementationOnce(async () => {
      throw new Error('extraction failed')
    })
    const app = createApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'demo')
      .attach('file', Buffer.from('not-a-zip'), 'evil.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('file_unreadable')
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('returns file_unreadable when the file field is missing', async () => {
    const app = createApp()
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
    const app = createApp()

    const res = await request(app)
      .post('/templates/analyze')
      .field('provider', 'gemini')
      .attach('file', buffer, 'subcontract-gulfstream-mechanical.docx')

    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    expect(templateCount()).toBe(before)
  })
})
