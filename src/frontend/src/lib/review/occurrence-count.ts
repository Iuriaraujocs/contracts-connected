import { normalizeSnippet } from './normalize-snippet.js'

export type OccurrenceCounts = {
  bodyOccurrences: number
  headerOccurrences: number
  footerOccurrences: number
}

const FALLBACK: OccurrenceCounts = {
  bodyOccurrences: 1,
  headerOccurrences: 0,
  footerOccurrences: 0,
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function snippetPattern(snippet: string): RegExp | null {
  const normalized = normalizeSnippet(snippet)
  if (!normalized) {
    return null
  }
  const parts = normalized.split(' ').map(escapeRegex)
  return new RegExp(parts.join('\\s+'), 'gi')
}

export function countOccurrencesInText(
  documentText: string,
  snippet: string,
): OccurrenceCounts {
  const pattern = snippetPattern(snippet)
  if (!pattern) {
    return FALLBACK
  }
  const matches = documentText.match(pattern)
  const total = matches?.length ?? 0
  if (total === 0) {
    return FALLBACK
  }
  return {
    bodyOccurrences: total,
    headerOccurrences: 0,
    footerOccurrences: 0,
  }
}

export function countOccurrencesInRoot(
  root: HTMLElement | null,
  snippet: string,
): OccurrenceCounts {
  if (!root) {
    return FALLBACK
  }
  try {
    return countOccurrencesInText(root.textContent ?? '', snippet)
  } catch {
    return FALLBACK
  }
}