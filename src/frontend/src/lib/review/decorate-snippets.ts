import type {
  ExtraFieldId,
  FieldDecision,
  SuggestionId,
} from '../../drafts/useTemplateDraft.js'
import { normalizeSnippet } from './normalize-snippet.js'

export type DecorateSuggestion = {
  id: SuggestionId
  snippet: string
}

export type DecorateResult = {
  highlightMiss: Set<SuggestionId>
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function longestSnippetFirst<T extends { snippet: string }>(
  items: T[],
): Array<{ item: T; index: number }> {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        normalizeSnippet(b.item.snippet).length -
        normalizeSnippet(a.item.snippet).length,
    )
}

const DASHES = '-\u2010\u2011\u2012\u2013\u2014\u2212'
const DOUBLE_QUOTES = '"\u201C\u201D'
const SINGLE_QUOTES = "'\u2018\u2019"
const ELLIPSIS = /\s*(?:\.{3}|\u2026)\s*/
const ELLIPSIS_GAP = '[\\s\\S]{0,300}?'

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

/** LLM snippets may use other dash/quote variants or elide the middle with an ellipsis. */
function snippetPattern(snippet: string): RegExp | null {
  const parts = normalizeSnippet(snippet)
    .split(ELLIPSIS)
    .filter((part) => part.length > 0)
  if (parts.length === 0) {
    return null
  }
  return new RegExp(parts.map(wordsPattern).join(ELLIPSIS_GAP), 'i')
}

export const REVIEW_MARK_SELECTOR = '[data-review-mark]'

/** SuperDoc keeps an off-screen copy of the text for assistive tech; marks there are invisible. */
const HIDDEN_TEXT_SELECTOR = '[data-v2-print-semantics]'

const LINE_SELECTOR = '.ts-line, p, li, td, th, h1, h2, h3, h4, h5, h6, div'

/** SuperDoc lays out each line at a fixed width, so marks must stay truly inline (not a button). */
function createMark(className: string): HTMLSpanElement {
  const mark = document.createElement('span')
  mark.className = `mark ${className}`
  mark.dataset.reviewMark = ''
  return mark
}

function unwrapMarks(root: HTMLElement): void {
  root.querySelectorAll(REVIEW_MARK_SELECTOR).forEach((node) => {
    const parent = node.parentNode
    if (!parent) {
      return
    }
    while (node.firstChild) {
      parent.insertBefore(node.firstChild, node)
    }
    parent.removeChild(node)
  })
}

function markStateClass(
  suggestionIndex: number,
  reviewIndex: number,
  decision: FieldDecision | undefined,
): string {
  if (suggestionIndex === reviewIndex) {
    return 'is-current'
  }
  if (decision?.status === 'variable') {
    return 'is-variable'
  }
  if (decision?.status === 'fixed') {
    return 'is-fixed'
  }
  return 'is-pending'
}

function createReviewMark(options: {
  id: SuggestionId
  className: string
  isCurrent: boolean
  onGoto: (id: SuggestionId) => void
}): HTMLSpanElement {
  const button = createMark(options.className)
  button.setAttribute('role', 'button')
  button.tabIndex = 0
  button.dataset.suggestionId = options.id
  if (options.isCurrent) {
    button.setAttribute('aria-current', 'true')
  }
  button.addEventListener('click', () => options.onGoto(options.id))
  button.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      options.onGoto(options.id)
    }
  })
  return button
}

function wrapSegment(
  textNode: Text,
  start: number,
  end: number,
  mark: HTMLSpanElement,
): void {
  const parent = textNode.parentNode
  if (!parent) {
    return
  }

  const range = document.createRange()
  range.setStart(textNode, start)
  range.setEnd(textNode, end)

  try {
    range.surroundContents(mark)
  } catch {
    mark.textContent = textNode.textContent?.slice(start, end) ?? ''
    const before = textNode.textContent?.slice(0, start) ?? ''
    const after = textNode.textContent?.slice(end) ?? ''
    if (before) {
      parent.insertBefore(document.createTextNode(before), textNode)
    }
    parent.insertBefore(mark, textNode)
    if (after) {
      textNode.textContent = after
    } else {
      parent.removeChild(textNode)
    }
  }
}

function collectTextNodes(root: HTMLElement): Text[] {
  const nodes: Text[] = []
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text
      if (!textNode.parentElement?.closest(REVIEW_MARK_SELECTOR)) {
        nodes.push(textNode)
      }
      return
    }
    if (node instanceof Element && node.matches(HIDDEN_TEXT_SELECTOR)) {
      return
    }
    node.childNodes.forEach(visit)
  }
  visit(root)
  return nodes
}

/**
 * SuperDoc paints each line, and each formatting run inside it, as its own element,
 * so a snippet is matched against the joined visible text and marked piece by piece.
 */
function markFirstMatch(
  root: HTMLElement,
  pattern: RegExp,
  buildMark: () => HTMLSpanElement,
): boolean {
  const segments: Array<{ node: Text; start: number }> = []
  let text = ''
  let previousLine: Element | null = null
  for (const node of collectTextNodes(root)) {
    const line = node.parentElement?.closest(LINE_SELECTOR) ?? null
    if (segments.length > 0 && line !== previousLine) {
      text += ' '
    }
    segments.push({ node, start: text.length })
    text += node.textContent ?? ''
    previousLine = line
  }

  const match = pattern.exec(text)
  if (!match || match[0].length === 0) {
    return false
  }
  const matchStart = match.index
  const matchEnd = match.index + match[0].length

  let wrapped = false
  for (const segment of segments) {
    const nodeText = segment.node.textContent ?? ''
    const start = Math.max(matchStart, segment.start) - segment.start
    const end = Math.min(matchEnd, segment.start + nodeText.length) - segment.start
    if (start < end && nodeText.slice(start, end).trim().length > 0) {
      wrapSegment(segment.node, start, end, buildMark())
      wrapped = true
    }
  }
  return wrapped
}

const MAX_MARKS_PER_SNIPPET = 64

function markAllMatches(
  root: HTMLElement,
  pattern: RegExp,
  buildMark: () => HTMLSpanElement,
): boolean {
  let found = false
  for (let i = 0; i < MAX_MARKS_PER_SNIPPET; i += 1) {
    if (!markFirstMatch(root, pattern, buildMark)) {
      break
    }
    found = true
  }
  return found
}

export function decorateSnippets(
  root: HTMLElement,
  suggestions: DecorateSuggestion[],
  decisions: Record<SuggestionId, FieldDecision>,
  reviewIndex: number,
  onGoto: (id: SuggestionId) => void,
): DecorateResult {
  unwrapMarks(root)

  const highlightMiss = new Set<SuggestionId>()

  for (const { item: suggestion, index: suggestionIndex } of longestSnippetFirst(
    suggestions,
  )) {
    const pattern = snippetPattern(suggestion.snippet)
    if (!pattern) {
      highlightMiss.add(suggestion.id)
      continue
    }

    const decision = decisions[suggestion.id]
    const className = markStateClass(suggestionIndex, reviewIndex, decision)
    const isCurrent = suggestionIndex === reviewIndex
    const found = markAllMatches(root, pattern, () =>
      createReviewMark({ id: suggestion.id, className, isCurrent, onGoto }),
    )

    if (!found) {
      highlightMiss.add(suggestion.id)
    }
  }

  const currentId = suggestions[reviewIndex]?.id
  const current = currentId
    ? root.querySelector(
        `${REVIEW_MARK_SELECTOR}.is-current[data-suggestion-id="${currentId}"]`,
      )
    : null
  if (current && 'scrollIntoView' in current) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    current.scrollIntoView({
      block: 'center',
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  return { highlightMiss }
}

export type SummaryExtraMark = {
  id: ExtraFieldId
  snippet: string
}

function markSummaryClass(
  decision: FieldDecision | undefined,
): string {
  if (decision?.status === 'variable') {
    return 'is-variable'
  }
  if (decision?.status === 'fixed') {
    return 'is-fixed'
  }
  return 'is-pending'
}

export function decorateSummarySnippets(
  root: HTMLElement,
  suggestions: DecorateSuggestion[],
  decisions: Record<SuggestionId, FieldDecision>,
  extras: SummaryExtraMark[],
): void {
  unwrapMarks(root)

  for (const { item: suggestion } of longestSnippetFirst(suggestions)) {
    const pattern = snippetPattern(suggestion.snippet)
    if (!pattern) {
      continue
    }
    const decision = decisions[suggestion.id]
    const className = markSummaryClass(decision)
    markAllMatches(root, pattern, () => {
      const mark = createMark(className)
      mark.dataset.suggestionId = suggestion.id
      return mark
    })
  }

  for (const extra of extras) {
    const pattern = snippetPattern(extra.snippet)
    if (!pattern) {
      continue
    }
    markAllMatches(root, pattern, () => {
      const mark = createMark('is-variable')
      mark.dataset.extraId = extra.id
      return mark
    })
  }
}