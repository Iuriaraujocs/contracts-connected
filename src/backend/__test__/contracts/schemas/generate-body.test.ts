import { describe, expect, it } from 'vitest'
import { parseGenerateBody } from '../../../modules/contracts/schemas/generate-body.js'

describe('parseGenerateBody', () => {
  it('rejects provider at the root', () => {
    const outcome = parseGenerateBody({
      provider: 'demo',
      values: { scope_amount: '$1.00' },
    })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('validation_error')
    }
  })

  it('rejects missing values', () => {
    const outcome = parseGenerateBody({})
    expect(outcome.ok).toBe(false)
  })

  it('accepts a values-only payload', () => {
    const outcome = parseGenerateBody({
      values: { buying_company_name: 'Acme Corp' },
    })
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.data.values.buying_company_name).toBe('Acme Corp')
    }
  })
})
