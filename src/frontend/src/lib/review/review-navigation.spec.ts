import { describe, expect, it } from 'vitest'
import { isLastIndex, nextIndexAfterDecision } from './review-navigation.js'

describe('review-navigation', () => {
  it('advances index until summary', () => {
    expect(nextIndexAfterDecision(0, 3)).toBe(1)
    expect(nextIndexAfterDecision(2, 3)).toBe('summary')
  })

  it('detects last index', () => {
    expect(isLastIndex(2, 3)).toBe(true)
    expect(isLastIndex(1, 3)).toBe(false)
  })
})