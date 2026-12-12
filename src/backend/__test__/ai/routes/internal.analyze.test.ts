import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestApp } from '../../helpers/create-test-app.js'
import { closeDb, resetDbForTests } from '../../../shared/db/connection.js'
import { analyzeSuccessSchema } from '../../../modules/ai/schemas/analyze-response.js'
import { suggestionsOutputSchema } from '../../../modules/ai/schemas/suggestions.js'
import { extractDocxPlainText } from '../../helpers/extract-docx-text.js'
import { MAX_EXTRACTED_TEXT_LENGTH } from '../../../modules/ai/services/analyze.service.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const docxFixtures = [
  'subcontract-gulfstream-mechanical.docx',
  'subcontract-summit-ridge-electric.docx',
  'subcontract-palmetto-drywall.docx',
]

describe('POST /internal/ai/analyze', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-analyze-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns validation_error for malformed JSON bodies', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/analyze')
      .send({ provider: 'demo' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('refuses extracted text above 8000 characters', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/analyze')
      .send({
        provider: 'demo',
        extractedText: 'x'.repeat(MAX_EXTRACTED_TEXT_LENGTH + 1),
      })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
  })

  it('accepts optional fileName without affecting standIn for known names', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/analyze')
      .send({
        provider: 'demo',
        extractedText: 'Project: Site\n$2,000.00',
        fileName: 'subcontract-summit-ridge-electric.docx',
      })
    expect(res.status).toBe(200)
    expect(res.body.standIn).toBe(false)
  })

  it('accepts exactly 8000 characters', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/analyze')
      .send({
        provider: 'demo',
        extractedText: 'y'.repeat(MAX_EXTRACTED_TEXT_LENGTH),
      })
    expect(res.status).toBe(200)
    expect(() => analyzeSuccessSchema.parse(res.body)).not.toThrow()
    expect(res.body.standIn).toBe(true)
  })

  it.each(docxFixtures)(
    'runs demo analysis for fixture %s',
    async (fileName) => {
      const text = extractDocxPlainText(join(repoRoot, 'docs', fileName))
      expect(text.length).toBeGreaterThan(0)

      const app = createTestApp()
      const res = await request(app)
        .post('/internal/ai/analyze')
        .send({ provider: 'demo', extractedText: text, fileName })

      expect(res.status).toBe(200)
      expect(() => suggestionsOutputSchema.parse(res.body)).not.toThrow()
      expect(res.body.standIn).toBe(false)
    },
  )
})
