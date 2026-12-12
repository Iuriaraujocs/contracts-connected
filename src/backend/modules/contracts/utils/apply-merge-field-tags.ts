import type { SuperDocDocument } from '@superdoc/sdk'
import type { TemplateMergeField } from '../../documents/models/template.js'
import { normalizeSnippet } from './normalize-snippet.js'
import { snippetSearchPattern } from './snippet-pattern.js'

export class SnippetOccurrenceMismatchError extends Error {
  constructor(message = 'Snippet occurrence count mismatch') {
    super(message)
    this.name = 'SnippetOccurrenceMismatchError'
  }
}

type StoryIn =
  | { kind: 'story'; storyType: 'body' }
  | { kind: 'story'; storyType: 'headerFooterPart'; refId: string }

type QueryMatchResult = Awaited<ReturnType<SuperDocDocument['query']['match']>>
type QueryMatchItem = QueryMatchResult['items'][number]
type TextMatchItem = Extract<QueryMatchItem, { matchKind: 'text' }>

async function listMatches(
  doc: SuperDocDocument,
  storyIn: StoryIn,
  pattern: string,
): Promise<TextMatchItem[]> {
  const result = await doc.query.match({
    in: storyIn,
    select: {
      type: 'text',
      pattern,
      mode: 'regex',
      caseSensitive: false,
    },
  })
  // A text selector yields text matches. Excluding node matches keeps the
  // result typed as a text match without trusting the discriminant of doubles.
  return result.items.filter(
    (item): item is TextMatchItem => item.matchKind !== 'node',
  )
}

async function replaceMatches(
  doc: SuperDocDocument,
  matches: TextMatchItem[],
  value: string,
): Promise<void> {
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const item = matches[index]
    if (!item) {
      continue
    }
    await doc.replace({
      target: item.target,
      text: value,
    })
  }
}

async function applyInStories(
  doc: SuperDocDocument,
  pattern: string,
  expectedCount: number,
  value: string,
  stories: StoryIn[],
): Promise<void> {
  if (expectedCount === 0) {
    return
  }

  const matches: TextMatchItem[] = []
  for (const storyIn of stories) {
    const found = await listMatches(doc, storyIn, pattern)
    matches.push(...found)
  }

  if (matches.length !== expectedCount) {
    throw new SnippetOccurrenceMismatchError()
  }

  await replaceMatches(doc, matches, value)
}

async function headerFooterStories(
  doc: SuperDocDocument,
  kind: 'header' | 'footer',
): Promise<StoryIn[]> {
  const parts = await doc.headerFooters.parts.list({})
  return parts.items
    .filter((part) => part.kind === kind)
    .map((part) => ({
      kind: 'story' as const,
      storyType: 'headerFooterPart' as const,
      refId: part.refId,
    }))
}

async function applySnippetOccurrences(
  doc: SuperDocDocument,
  field: TemplateMergeField,
  value: string,
): Promise<void> {
  const expectedTotal =
    field.bodyOccurrences + field.headerOccurrences + field.footerOccurrences

  // No occurrence was recorded at confirmation: the part does not change.
  if (expectedTotal === 0) {
    return
  }

  const pattern = snippetSearchPattern(field.snippet)
  if (!pattern) {
    throw new SnippetOccurrenceMismatchError()
  }

  await applyInStories(doc, pattern, field.bodyOccurrences, value, [
    { kind: 'story', storyType: 'body' },
  ])

  const headerStories = await headerFooterStories(doc, 'header')
  await applyInStories(
    doc,
    pattern,
    field.headerOccurrences,
    value,
    headerStories,
  )

  const footerStories = await headerFooterStories(doc, 'footer')
  await applyInStories(
    doc,
    pattern,
    field.footerOccurrences,
    value,
    footerStories,
  )
}

export async function applyMergeFieldTags(
  doc: SuperDocDocument,
  fields: TemplateMergeField[],
  values: Map<string, string>,
): Promise<void> {
  const sorted = [...fields].sort(
    (left, right) =>
      normalizeSnippet(right.snippet).length -
      normalizeSnippet(left.snippet).length,
  )

  for (const field of sorted) {
    const value = values.get(field.name)
    if (value === undefined) {
      continue
    }

    const selection = await doc.contentControls.selectByTag({ tag: field.name })
    if (selection.items.length > 0) {
      for (const item of selection.items) {
        await doc.contentControls.text.setValue({
          target: item.target,
          value,
        })
      }
      continue
    }

    await applySnippetOccurrences(doc, field, value)
  }
}
