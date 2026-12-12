import { describe, expect, it } from 'vitest'
import { buildEffectiveValues } from '../../../modules/contracts/utils/build-effective-values.js'

describe('buildEffectiveValues', () => {
  const baseFields = ['scope_amount', 'buying_company_name']

  it('trims values and rejects an unknown key', () => {
    const outcome = buildEffectiveValues(baseFields, {
      scope_amount: '  $10.00  ',
      buying_company_name: 'Acme',
      extra_field: 'nope',
    })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('validation_error')
    }
  })

  it('rejects a missing required field', () => {
    const outcome = buildEffectiveValues(baseFields, {
      scope_amount: '$10.00',
    })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('empty_field')
    }
  })

  it('derives scope_amount_in_words and ignores a client-provided override', () => {
    const outcome = buildEffectiveValues(
      [...baseFields, 'scope_amount_in_words'],
      {
        scope_amount: '$638,000.00',
        buying_company_name: 'Harborline',
        scope_amount_in_words: 'client override',
      },
    )
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.values.get('scope_amount_in_words')).toBe(
        'Six Hundred Thirty-Eight Thousand and 00/100 Dollars',
      )
    }
  })

  it('accepts free-text scope_amount and derives no words when it is not a valid USD amount', () => {
    const outcome = buildEffectiveValues(
      ['scope_amount', 'scope_amount_in_words'],
      { scope_amount: 'not-money' },
    )
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.values.get('scope_amount')).toBe('not-money')
      expect(outcome.values.has('scope_amount_in_words')).toBe(false)
    }
  })
})
