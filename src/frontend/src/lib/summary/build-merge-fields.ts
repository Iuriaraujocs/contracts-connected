import type {
  AdditionalField,
  FieldDecision,
  SuggestionId,
  TemplateDraft,
} from '../../drafts/useTemplateDraft.js'
import type { OccurrenceCounts } from '../review/occurrence-count.js'
import type { DraftSuggestion } from '../../drafts/useTemplateDraft.js'

export type MergeFieldPayload = {
  name: string
  description: string
  snippet: string
  sourceValue: string | null
  bodyOccurrences: number
  headerOccurrences: number
  footerOccurrences: number
  definitionSource: 'accepted_suggestion' | 'additional_field'
}

export function buildMergeFields(
  draft: TemplateDraft,
  lookup: (snippet: string) => OccurrenceCounts,
): MergeFieldPayload[] {
  const fields: MergeFieldPayload[] = []

  for (const suggestion of draft.suggestions) {
    const decision = draft.decisions[suggestion.id]
    if (!decision || decision.status !== 'variable') {
      continue
    }
    const counts = lookup(suggestion.snippet)
    fields.push({
      name: decision.name,
      description: decision.description,
      snippet: suggestion.snippet,
      sourceValue: suggestion.snippet,
      bodyOccurrences: counts.bodyOccurrences,
      headerOccurrences: counts.headerOccurrences,
      footerOccurrences: counts.footerOccurrences,
      definitionSource: 'accepted_suggestion',
    })
  }

  for (const extra of draft.extras) {
    const counts = lookup(extra.snippet)
    fields.push({
      name: extra.name,
      description: extra.description,
      snippet: extra.snippet,
      sourceValue: extra.sourceValue ?? extra.snippet,
      bodyOccurrences: counts.bodyOccurrences,
      headerOccurrences: counts.headerOccurrences,
      footerOccurrences: counts.footerOccurrences,
      definitionSource: 'additional_field',
    })
  }

  return fields
}

export function suggestionsForMerge(
  suggestions: DraftSuggestion[],
  decisions: Record<SuggestionId, FieldDecision>,
): DraftSuggestion[] {
  return suggestions.filter(
    (item) => decisions[item.id]?.status === 'variable',
  )
}

export function extrasForMerge(extras: AdditionalField[]): AdditionalField[] {
  return extras
}