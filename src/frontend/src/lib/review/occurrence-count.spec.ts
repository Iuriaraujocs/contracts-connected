import { describe, expect, it } from 'vitest'
import { countOccurrencesInText } from './occurrence-count.js'

describe('occurrence-count', () => {
  it('counts repeated snippets in plain text', () => {
    const counts = countOccurrencesInText(
      'Amount $10,000 due. Pay $10,000 on completion.',
      '$10,000',
    )
    expect(counts.bodyOccurrences).toBe(2)
    expect(counts.headerOccurrences).toBe(0)
  })

  it('falls back to 1 when snippet is missing', () => {
    const counts = countOccurrencesInText('hello', 'not-there')
    expect(counts.bodyOccurrences).toBe(1)
  })
})