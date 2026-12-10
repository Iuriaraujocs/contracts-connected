import { describe, expect, it } from 'vitest'
import { amountInWords } from './amount-in-words.js'

describe('amountInWords', () => {
  it('formats Bayside brief amount', () => {
    expect(amountInWords('$638,000.00')).toBe(
      'Six Hundred Thirty-Eight Thousand and 00/100 Dollars',
    )
  })

  it('returns empty for invalid input', () => {
    expect(amountInWords('not money')).toBe('')
    expect(amountInWords('')).toBe('')
  })
})