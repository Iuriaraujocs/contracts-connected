import type { MergeFieldDetail } from '../../api/templates.types.js'
import { REVIEW_MARK_SELECTOR } from '../review/decorate-snippets.js'
import { normalizeSnippet } from '../review/normalize-snippet.js'
import { snippetPattern } from '../snippet-pattern.js'
import { buildEffectiveValuesMap } from './effective-values.js'

const HIDDEN_TEXT_SELECTOR = '[data-v2-print-semantics]'
const LINE_SELECTOR = '.ts-line, p, li, td, th, h1, h2, h3, h4, h5, h6, div'
export const EMPTY_LABEL = 'Still to fill in'
const ORIGINAL_TEXT_ATTR = 'originalText'

const SCOPE_AMOUNT = 'scope_amount'
const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

function createGenerationMark(
  className: string,
  originalText: string,
  visibleText: string,
): HTMLSpanElement {
  const mark = document.createElement('span')
  mark.className = `mark ${className}`
  mark.dataset.reviewMark = ''
  mark.dataset[ORIGINAL_TEXT_ATTR] = originalText
  mark.textContent = visibleText
  return mark
}

/**
 * Restores the original text of every mark before decorating again. The
 * decoration replaces an occurrence with its value, so only the stored original
 * text can bring the snippet back for a second pass (SuperDoc repaints and the
 * values watcher both schedule a new decoration).
 */
function unwrapMarks(root: HTMLElement): void {
  root.querySelectorAll(REVIEW_MARK_SELECTOR).forEach((node) => {
    const parent = node.parentNode
    if (!parent) {
      return
    }
    const element = node as HTMLElement
    const original =
      element.dataset[ORIGINAL_TEXT_ATTR] ?? node.textContent ?? ''
    parent.replaceChild(document.createTextNode(original), node)
  })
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

function wrapSegment(
  textNode: Text,
  start: number,
  end: number,
  visibleText: string,
  className: string,
): void {
  const parent = textNode.parentNode
  if (!parent) {
    return
  }

  const original = textNode.textContent?.slice(start, end) ?? ''
  const mark = createGenerationMark(className, original, visibleText)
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

/**
 * Marks the first match of `pattern` across the visible text. A match may span
 * several text nodes; only one of them carries the visible text, so the value
 * appears exactly once. The other intersected segments get empty marks that
 * keep their original text for the next pass.
 */
function markFirstMatchWithText(
  root: HTMLElement,
  pattern: RegExp,
  displayText: string,
  className: string,
  preserveText = false,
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

  const intersected: Array<{ node: Text; start: number; end: number }> = []
  for (const segment of segments) {
    const nodeText = segment.node.textContent ?? ''
    const start = Math.max(matchStart, segment.start) - segment.start
    const end =
      Math.min(matchEnd, segment.start + nodeText.length) - segment.start
    if (start < end) {
      intersected.push({ node: segment.node, start, end })
    }
  }

  const displayIndex = intersected.findIndex(
    ({ node, start, end }) =>
      (node.textContent ?? '').slice(start, end).trim().length > 0,
  )
  if (displayIndex === -1) {
    return false
  }

  intersected.forEach((segment, index) => {
    const segmentText = (segment.node.textContent ?? '').slice(
      segment.start,
      segment.end,
    )
    wrapSegment(
      segment.node,
      segment.start,
      segment.end,
      preserveText ? segmentText : index === displayIndex ? displayText : '',
      className,
    )
  })
  return true
}

const MAX_MARKS_PER_SNIPPET = 64

function markAllMatchesWithText(
  root: HTMLElement,
  pattern: RegExp,
  displayText: string,
  className: string,
  preserveText = false,
): void {
  for (let index = 0; index < MAX_MARKS_PER_SNIPPET; index += 1) {
    if (
      !markFirstMatchWithText(
        root,
        pattern,
        displayText,
        className,
        preserveText,
      )
    ) {
      break
    }
  }
}

function isFieldRequiredEmpty(
  field: MergeFieldDetail,
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
  effective: Map<string, string>,
): boolean {
  if (field.name === SCOPE_AMOUNT_IN_WORDS) {
    const names = new Set(mergeFields.map((item) => item.name))
    if (!names.has(SCOPE_AMOUNT)) {
      return false
    }
    return (
      !effective.has(SCOPE_AMOUNT_IN_WORDS) &&
      String(values[SCOPE_AMOUNT] ?? '').trim() === ''
    )
  }
  return String(values[field.name] ?? '').trim() === ''
}

export function decorateGenerationMarks(
  root: HTMLElement,
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
  options?: { marksOnly?: boolean },
): void {
  unwrapMarks(root)

  const effective = buildEffectiveValuesMap(mergeFields, values)
  const sorted = [...mergeFields].sort(
    (left, right) =>
      normalizeSnippet(right.snippet).length -
      normalizeSnippet(left.snippet).length,
  )

  for (const field of sorted) {
    const pattern = snippetPattern(field.snippet)
    if (!pattern) {
      continue
    }

    const displayValue = effective.get(field.name)

    if (options?.marksOnly) {
      // The blob is the server-generated document and already carries the
      // values, so the DOM pass only wraps the displayed text in a mark,
      // keeping it as painted.
      if (displayValue) {
        const valuePattern = snippetPattern(displayValue)
        if (valuePattern) {
          markAllMatchesWithText(
            root,
            valuePattern,
            displayValue,
            'is-variable',
            true,
          )
        }
        continue
      }
      if (isFieldRequiredEmpty(field, mergeFields, values, effective)) {
        const emptyPattern = snippetPattern(EMPTY_LABEL)
        if (emptyPattern) {
          markAllMatchesWithText(
            root,
            emptyPattern,
            EMPTY_LABEL,
            'is-empty',
            true,
          )
        }
      }
      continue
    }

    if (displayValue) {
      markAllMatchesWithText(root, pattern, displayValue, 'is-variable')
      continue
    }

    if (isFieldRequiredEmpty(field, mergeFields, values, effective)) {
      markAllMatchesWithText(root, pattern, EMPTY_LABEL, 'is-empty')
    }
  }
}
