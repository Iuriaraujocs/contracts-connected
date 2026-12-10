import { describe, expect, it } from 'vitest'
import {
  UNCERTAIN_VALIDATION_MESSAGE,
  validateUncertainVariable,
} from './uncertain-validation.js'

describe('validateUncertainVariable', () => {
  it('requires name and description on variable', () => {
    expect(validateUncertainVariable('', '').valid).toBe(false)
    expect(validateUncertainVariable('n', '').focusField).toBe('description')
    expect(validateUncertainVariable('n', 'd').valid).toBe(true)
    expect(validateUncertainVariable('', '').message).toBe(
      UNCERTAIN_VALIDATION_MESSAGE,
    )
  })
})