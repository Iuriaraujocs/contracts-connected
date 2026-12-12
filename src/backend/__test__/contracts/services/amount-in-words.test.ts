import { describe, expect, it } from 'vitest'
import { amountInWordsFromUsdString } from '../../../modules/contracts/utils/amount-in-words.js'

describe('amountInWordsFromUsdString', () => {
  it('formats the prototype case $638,000.00', () => {
    expect(amountInWordsFromUsdString('$638,000.00')).toBe(
      'Six Hundred Thirty-Eight Thousand and 00/100 Dollars',
    )
  })

  it('keeps cent digits with a leading zero', () => {
    expect(amountInWordsFromUsdString('$1.01')).toBe('One and 01/100 Dollars')
  })

  it('formats whole dollars without fractional input', () => {
    expect(amountInWordsFromUsdString('2500')).toBe(
      'Two Thousand Five Hundred and 00/100 Dollars',
    )
  })

  it('returns empty for malformed or empty input', () => {
    expect(amountInWordsFromUsdString('')).toBe('')
    expect(amountInWordsFromUsdString('not-money')).toBe('')
    expect(amountInWordsFromUsdString('$1,000,000,000')).toBe('')
  })
})
