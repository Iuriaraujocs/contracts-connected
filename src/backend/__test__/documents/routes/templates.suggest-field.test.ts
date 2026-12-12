import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import { createTestApp } from '../../helpers/create-test-app.js'
import type { Analysis } from '../../../modules/documents/ports/analysis.js'
import { ProviderUnavailableError } from '../../../shared/errors.js'
import { closeDb, resetDbForTests } from '../../../shared/db/connection.js'

describe('POST /templates/suggest-field', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-suggest-public-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns 200 with demo provider', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: '$9,000', provider: 'demo' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBeTruthy()
  })

  it('returns 422 for empty snippet', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: '', provider: 'demo' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('returns 422 for invalid provider', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: 'text', provider: 'bad' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('maps Analysis failure to provider_unavailable', async () => {
    const analysis: Analysis = {
      analyze: vi.fn(),
      suggestField: vi
        .fn()
        .mockRejectedValue(new ProviderUnavailableError('down')),
    }
    const app = createTestApp({ analysis })
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: 'hello', provider: 'demo' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
  })
})