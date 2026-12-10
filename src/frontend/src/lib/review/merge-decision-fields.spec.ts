import { describe, expect, it } from 'vitest'
import { mergeDecisionFields } from './merge-decision-fields.js'

describe('mergeDecisionFields', () => {
  const closed = {
    name: 'scope_amount',
    description: 'Pay amount',
    uncertainName: false,
  }

  it('uses suggestion fields when name is closed', () => {
    expect(mergeDecisionFields(closed, 'variable')).toEqual({
      name: 'scope_amount',
      description: 'Pay amount',
    })
  })

  it('uses overrides for uncertain variable', () => {
    const uncertain = { ...closed, uncertainName: true }
    expect(
      mergeDecisionFields(uncertain, 'variable', {
        name: 'custom',
        description: 'desc',
      }),
    ).toEqual({ name: 'custom', description: 'desc' })
  })

  it('falls back to suggestion defaults on uncertain fixed with empty inputs', () => {
    const uncertain = {
      name: 'suggested_name',
      description: 'suggested_desc',
      uncertainName: true,
    }
    expect(mergeDecisionFields(uncertain, 'fixed', { name: '', description: '' })).toEqual({
      name: 'suggested_name',
      description: 'suggested_desc',
    })
  })
})