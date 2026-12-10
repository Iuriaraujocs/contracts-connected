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

function snippetPattern(snippet: string): RegExp | null {
  const normalized = normalizeSnippet(snippet)
  if (!normalized) {
    return null
  }
  const parts = normalized.split(' ').map(escapeRegex)
  return new RegExp(parts.join('\\s+'), 'i')
}

function unwrapMarks(root: HTMLElement): void {
  root.querySelectorAll('button.mark').forEach((node) => {
    const button = node as HTMLButtonElement
    const parent = button.parentNode
    if (!parent) {
      return
    }
    while (button.firstChild) {
      parent.insertBefore(button.firstChild, button)
    }
    parent.removeChild(button)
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

function wrapRange(
  textNode: Text,
  start: number,
  end: number,
  options: {
    id: SuggestionId
    className: string
    isCurrent: boolean
    onGoto: (id: SuggestionId) => void
  },
): HTMLButtonElement {
  const parent = textNode.parentNode
  if (!parent) {
    throw new Error('text node has no parent')
  }

  const range = document.createRange()
  range.setStart(textNode, start)
  range.setEnd(textNode, end)

  const button = document.createElement('button')
  button.type = 'button'
  button.className = `mark ${options.className}`
  button.dataset.suggestionId = options.id
  if (options.isCurrent) {
    button.setAttribute('aria-current', 'true')
  }
  button.addEventListener('click', () => options.onGoto(options.id))

  try {
    range.surroundContents(button)
  } catch {
    const rangeText = textNode.textContent?.slice(start, end) ?? ''
    button.textContent = rangeText
    const before = textNode.textContent?.slice(0, start) ?? ''
    const after = textNode.textContent?.slice(end) ?? ''
    if (before) {
      parent.insertBefore(document.createTextNode(before), textNode)
    }
    parent.insertBefore(button, textNode)
    if (after) {
      textNode.textContent = after
    } else {
      parent.removeChild(textNode)
    }
  }

  return button
}

function collectTextNodes(root: HTMLElement): Text[] {
  const nodes: Text[] = []
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text
      if (!textNode.parentElement?.closest('button.mark')) {
        nodes.push(textNode)
      }
      return
    }
    node.childNodes.forEach(visit)
  }
  visit(root)
  return nodes
}

function findMatches(text: string, pattern: RegExp): Array<{ start: number; end: number }> {
  const matches: Array<{ start: number; end: number }> = []
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const global = new RegExp(pattern.source, flags)
  let match = global.exec(text)
  while (match) {
    matches.push({ start: match.index, end: match.index + match[0].length })
    match = global.exec(text)
  }
  return matches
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

  for (const [suggestionIndex, suggestion] of suggestions.entries()) {
    const pattern = snippetPattern(suggestion.snippet)
    if (!pattern) {
      highlightMiss.add(suggestion.id)
      continue
    }

    const decision = decisions[suggestion.id]
    const className = markStateClass(suggestionIndex, reviewIndex, decision)
    const isCurrent = suggestionIndex === reviewIndex
    let found = false

    let guard = 0
    while (guard < 64) {
      guard += 1
      let wrapped = false
      for (const textNode of collectTextNodes(root)) {
        if (!textNode.parentNode) {
          continue
        }
        const matches = findMatches(textNode.textContent ?? '', pattern)
        if (matches.length === 0) {
          continue
        }
        found = true
        wrapped = true
        const match = matches[0]!
        wrapRange(textNode, match.start, match.end, {
          id: suggestion.id,
          className,
          isCurrent,
          onGoto,
        })
        break
      }
      if (!wrapped) {
        break
      }
    }

    if (!found) {
      highlightMiss.add(suggestion.id)
    }
  }

  const currentId = suggestions[reviewIndex]?.id
  const current = currentId
    ? root.querySelector(
        `button.mark.is-current[data-suggestion-id="${currentId}"]`,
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

  for (const suggestion of suggestions) {
    const pattern = snippetPattern(suggestion.snippet)
    if (!pattern) {
      continue
    }
    const decision = decisions[suggestion.id]
    const className = markSummaryClass(decision)

    let guard = 0
    while (guard < 64) {
      guard += 1
      let wrapped = false
      for (const textNode of collectTextNodes(root)) {
        if (!textNode.parentNode) {
          continue
        }
        const matches = findMatches(textNode.textContent ?? '', pattern)
        if (matches.length === 0) {
          continue
        }
        wrapped = true
        const match = matches[0]!
        const button = document.createElement('span')
        button.className = `mark ${className}`
        button.dataset.suggestionId = suggestion.id
        const range = document.createRange()
        range.setStart(textNode, match.start)
        range.setEnd(textNode, match.end)
        try {
          range.surroundContents(button)
        } catch {
          const rangeText = textNode.textContent?.slice(match.start, match.end) ?? ''
          button.textContent = rangeText
          const parent = textNode.parentNode
          const before = textNode.textContent?.slice(0, match.start) ?? ''
          const after = textNode.textContent?.slice(match.end) ?? ''
          if (before) {
            parent.insertBefore(document.createTextNode(before), textNode)
          }
          parent.insertBefore(button, textNode)
          if (after) {
            textNode.textContent = after
          } else {
            parent.removeChild(textNode)
          }
        }
        break
      }
      if (!wrapped) {
        break
      }
    }
  }

  for (const extra of extras) {
    const pattern = snippetPattern(extra.snippet)
    if (!pattern) {
      continue
    }
    let guard = 0
    while (guard < 64) {
      guard += 1
      let wrapped = false
      for (const textNode of collectTextNodes(root)) {
        if (!textNode.parentNode) {
          continue
        }
        const matches = findMatches(textNode.textContent ?? '', pattern)
        if (matches.length === 0) {
          continue
        }
        wrapped = true
        const match = matches[0]!
        const span = document.createElement('span')
        span.className = 'mark is-variable'
        span.dataset.extraId = extra.id
        const range = document.createRange()
        range.setStart(textNode, match.start)
        range.setEnd(textNode, match.end)
        try {
          range.surroundContents(span)
        } catch {
          span.textContent = textNode.textContent?.slice(match.start, match.end) ?? ''
        }
        break
      }
      if (!wrapped) {
        break
      }
    }
  }
}