import { describe, expect, it } from 'vitest'
import { normalizeSnippet } from './normalize-snippet.js'

describe('normalizeSnippet', () => {
  it('collapses whitespace for DOM search', () => {
    expect(normalizeSnippet('  foo   bar \n baz  ')).toBe('foo bar baz')
  })
})