import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import { createApp, bootstrapServices } from '../../../app.js'
import * as aiModule from '../../ai/index.js'
import { closeDb, resetDbForTests } from '../db/connection.js'

describe('POST /templates/suggest-field', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-suggest-public-${process.pid}.sqlite`
    resetDbForTests()
    bootstrapServices()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns 200 with demo provider', async () => {
    const app = createApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: '$9,000', provider: 'demo' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBeTruthy()
  })

  it('returns 422 for empty snippet', async () => {
    const app = createApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: '', provider: 'demo' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('returns 422 for invalid provider', async () => {
    const app = createApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: 'text', provider: 'bad' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })

  it('maps facade failure to provider_unavailable', async () => {
    const spy = vi.spyOn(aiModule, 'suggestFieldFacade').mockResolvedValue({
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'down',
        },
      },
    })
    const app = createApp()
    const res = await request(app)
      .post('/templates/suggest-field')
      .send({ snippet: 'hello', provider: 'demo' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('provider_unavailable')
    spy.mockRestore()
  })
})