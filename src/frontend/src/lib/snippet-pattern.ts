import { normalizeSnippet } from './review/normalize-snippet.js'

/**
 * Mirror of `src/backend/modules/contracts/utils/snippet-pattern.ts`.
 *
 * The Document Service, the summary confirmation and the generation review
 * must agree on what counts as an occurrence of a snippet. Keep both files in
 * sync: an occurrence is contiguous text equal to the snippet (flexible
 * spacing), with the usual dash/quote variants and an ellipsis that may be
 * written as `...` or `…`. The ellipsis is a literal token, never a
 * jump over intermediate text.
 */
const DASHES = '-\u2010\u2011\u2012\u2013\u2014\u2212'
const DOUBLE_QUOTES = '"\u201C\u201D'
const SINGLE_QUOTES = "'\u2018\u2019"
const ELLIPSIS = /\s*(?:\.{3}|\u2026)\s*/
const ELLIPSIS_TOKEN = '\\s*(?:\\.{3}|\\u2026)\\s*'

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function charPattern(char: string): string {
  if (DASHES.includes(char)) {
    return `[${DASHES}]`
  }
  if (DOUBLE_QUOTES.includes(char)) {
    return `[${DOUBLE_QUOTES}]`
  }
  if (SINGLE_QUOTES.includes(char)) {
    return `[${SINGLE_QUOTES}]`
  }
  return escapeRegex(char)
}

function wordsPattern(text: string): string {
  return text
    .split(' ')
    .map((word) => [...word].map(charPattern).join(''))
    .join('\\s+')
}

/** Regex source, for `query.match({ select: { mode: 'regex' } })`. */
export function snippetSearchPattern(snippet: string): string | null {
  const parts = normalizeSnippet(snippet)
    .split(ELLIPSIS)
    .filter((part) => part.length > 0)
  if (parts.length === 0) {
    return null
  }
  return parts.map(wordsPattern).join(ELLIPSIS_TOKEN)
}

/** Case-insensitive RegExp for DOM-based decoration. */
export function snippetPattern(snippet: string): RegExp | null {
  const source = snippetSearchPattern(snippet)
  return source ? new RegExp(source, 'i') : null
}
