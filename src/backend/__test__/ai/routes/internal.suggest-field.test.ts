import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestApp } from '../../helpers/create-test-app.js'
import { closeDb, resetDbForTests } from '../../../shared/db/connection.js'

describe('POST /internal/ai/suggest-field', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-suggest-internal-${process.pid}.sqlite`
    resetDbForTests()
    createTestApp()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns demo suggestion for valid snippet', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/suggest-field')
      .send({ snippet: '$5,000.00' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('scope_amount')
    expect(res.body.description).toBeTruthy()
  })

  it('returns validation_error for empty snippet', async () => {
    const app = createTestApp()
    const res = await request(app)
      .post('/internal/ai/suggest-field')
      .send({ snippet: '' })
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('validation_error')
  })
})