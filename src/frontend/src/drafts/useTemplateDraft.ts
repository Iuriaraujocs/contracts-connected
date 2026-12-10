import type { AnalyzeSuggestionsResponse } from '../api/templates.js'
import { normalizeSnippet } from '../lib/review/normalize-snippet.js'
import { mergeDecisionFields } from '../lib/review/merge-decision-fields.js'
import { nextIndexAfterDecision } from '../lib/review/review-navigation.js'
import {
  validateUncertainVariable,
  type UncertainValidationResult,
} from '../lib/review/uncertain-validation.js'

export type AnalysisProvider = 'gemini' | 'groq' | 'demo'

export type TemplateDraftPhase =
  | 'holding'
  | 'reading'
  | 'failed'
  | 'review'
  | 'summary'
  | 'ready'

export type ExtraFieldId = `e-${number}`

export type AdditionalField = {
  id: ExtraFieldId
  snippet: string
  name: string
  description: string
  sourceValue?: string
}

export type SummaryErrorKind = 'title' | 'title-taken' | 'none'

export type LastSavedTemplate = {
  id: string
  title: string
  category: string | null
}

export type Suggestion = AnalyzeSuggestionsResponse['suggestions'][number]

export type SuggestionId = `s-${number}`

export type DraftSuggestion = Suggestion & {
  id: SuggestionId
}

export type FieldDecision = {
  status: 'variable' | 'fixed'
  name: string
  description: string
  decidedAt: number
}

export type TemplateDraft = {
  title: string
  category: string
  file: File
  fileName: string
  phase: TemplateDraftPhase
  providerUsed: AnalysisProvider
  suggestions: DraftSuggestion[]
  standIn: boolean
  reviewIndex: number
  decisions: Record<SuggestionId, FieldDecision>
  reviewNote: string | null
  failureCode: string | null
  failureMessage: string | null
  extras: AdditionalField[]
  summaryError: SummaryErrorKind
}

export type TemplateDraftSnapshot = TemplateDraft | null

export type RecordDecisionResult =
  | { ok: true; wentToSummary: boolean }
  | { ok: false; focusField?: UncertainValidationResult['focusField'] }

const emptyDraft = (): TemplateDraft => ({
  title: '',
  category: '',
  file: new File([], 'empty.docx'),
  fileName: '',
  phase: 'holding',
  providerUsed: 'demo',
  suggestions: [],
  standIn: false,
  reviewIndex: 0,
  decisions: {},
  reviewNote: null,
  failureCode: null,
  failureMessage: null,
  extras: [],
  summaryError: 'none',
})

let draft: TemplateDraft | null = null
let lastSavedTemplate: LastSavedTemplate | null = null
let extraIdCounter = 0

export function getLastSavedTemplate(): LastSavedTemplate | null {
  return lastSavedTemplate
}

export function setLastSavedTemplate(value: LastSavedTemplate): void {
  lastSavedTemplate = value
}

export function clearLastSavedTemplate(): void {
  lastSavedTemplate = null
}

export function getTemplateDraft(): TemplateDraftSnapshot {
  return draft
}

export function resetTemplateDraft(): void {
  draft = null
  extraIdCounter = 0
}

export function clearDraftAfterSave(): void {
  draft = null
  extraIdCounter = 0
}

export function hasTemplateDraft(): boolean {
  return draft !== null
}

export function setFromUpload(input: {
  title: string
  category: string
  file: File
  provider: AnalysisProvider
}): void {
  draft = {
    ...emptyDraft(),
    title: input.title,
    category: input.category,
    file: input.file,
    fileName: input.file.name,
    phase: 'holding',
    providerUsed: input.provider,
  }
}

export function beginReading(provider: AnalysisProvider): void {
  if (!draft) {
    return
  }
  draft = {
    ...draft,
    phase: 'reading',
    providerUsed: provider,
    failureCode: null,
    failureMessage: null,
  }
}

export function setFailed(input: {
  code: string
  message: string
  provider: AnalysisProvider
}): void {
  if (!draft) {
    return
  }
  draft = {
    ...draft,
    phase: 'failed',
    providerUsed: input.provider,
    failureCode: input.code,
    failureMessage: input.message,
  }
}

function mapSuggestionsWithIds(
  suggestions: Suggestion[],
): DraftSuggestion[] {
  return suggestions.map((item, index) => ({
    ...item,
    id: `s-${index}` as SuggestionId,
  }))
}

export function setSuccess(
  suggestions: Suggestion[],
  standIn: boolean,
): void {
  if (!draft) {
    return
  }
  const mapped = mapSuggestionsWithIds(suggestions)
  const phase: TemplateDraftPhase =
    mapped.length === 0 ? 'summary' : 'review'
  draft = {
    ...draft,
    phase,
    suggestions: mapped,
    standIn,
    reviewIndex: 0,
    decisions: {},
    reviewNote: null,
    failureCode: null,
    failureMessage: null,
    extras: [],
    summaryError: 'none',
  }
}

export function currentSuggestion(): DraftSuggestion | null {
  if (!draft || draft.phase !== 'review') {
    return null
  }
  return draft.suggestions[draft.reviewIndex] ?? null
}

export function clearReviewNote(): void {
  if (!draft) {
    return
  }
  draft = { ...draft, reviewNote: null }
}

export function goPrevField(): void {
  if (!draft || draft.reviewIndex <= 0) {
    return
  }
  draft = {
    ...draft,
    reviewIndex: draft.reviewIndex - 1,
    reviewNote: null,
  }
}

export function goToSuggestion(id: SuggestionId): void {
  if (!draft) {
    return
  }
  const index = draft.suggestions.findIndex((item) => item.id === id)
  if (index < 0) {
    return
  }
  draft = {
    ...draft,
    reviewIndex: index,
    reviewNote: null,
  }
}

export function recordDecision(
  choice: 'variable' | 'fixed',
  overrides?: { name?: string; description?: string },
): RecordDecisionResult {
  if (!draft || draft.phase !== 'review') {
    return { ok: false }
  }
  const suggestion = draft.suggestions[draft.reviewIndex]
  if (!suggestion) {
    return { ok: false }
  }

  if (choice === 'variable' && suggestion.uncertainName) {
    const validation = validateUncertainVariable(
      overrides?.name ?? '',
      overrides?.description ?? '',
    )
    if (!validation.valid) {
      draft = {
        ...draft,
        reviewNote: validation.message,
      }
      return { ok: false, focusField: validation.focusField }
    }
  }

  const { name, description } = mergeDecisionFields(
    suggestion,
    choice,
    overrides,
  )

  const newDecisions: Record<SuggestionId, FieldDecision> = {
    ...draft.decisions,
    [suggestion.id]: {
      status: choice,
      name,
      description,
      decidedAt: Date.now(),
    },
  }

  const next = nextIndexAfterDecision(
    draft.reviewIndex,
    draft.suggestions.length,
  )

  if (next === 'summary') {
    draft = {
      ...draft,
      decisions: newDecisions,
      phase: 'summary',
      reviewNote: null,
      summaryError: 'none',
    }
    return { ok: true, wentToSummary: true }
  }

  draft = {
    ...draft,
    decisions: newDecisions,
    reviewIndex: next,
    reviewNote: null,
  }
  return { ok: true, wentToSummary: false }
}

export function restoreHoldingFromFailed(): void {
  if (!draft || draft.phase !== 'failed') {
    return
  }
  draft = {
    ...draft,
    phase: 'holding',
    failureCode: null,
    failureMessage: null,
  }
}

export function countVariableDecisions(
  decisions: Record<SuggestionId, FieldDecision>,
): number {
  return Object.values(decisions).filter((item) => item.status === 'variable')
    .length
}

export function countFixedDecisions(
  decisions: Record<SuggestionId, FieldDecision>,
): number {
  return Object.values(decisions).filter((item) => item.status === 'fixed')
    .length
}

export function variableCount(current: TemplateDraft): number {
  return countVariableDecisions(current.decisions) + current.extras.length
}

export function setSummaryTitle(title: string): void {
  if (!draft) {
    return
  }
  draft = { ...draft, title, summaryError: 'none' }
}

export function setSummaryCategory(category: string): void {
  if (!draft) {
    return
  }
  draft = { ...draft, category }
}

export function setSummaryError(kind: SummaryErrorKind): void {
  if (!draft) {
    return
  }
  draft = { ...draft, summaryError: kind }
}

export function goReviewAgain(): void {
  if (!draft || draft.phase !== 'summary' || draft.suggestions.length === 0) {
    return
  }
  draft = {
    ...draft,
    phase: 'review',
    reviewIndex: draft.suggestions.length - 1,
    summaryError: 'none',
  }
}

export function addOrUpdateExtra(input: {
  snippet: string
  name: string
  description: string
  sourceValue?: string
}): void {
  if (!draft) {
    return
  }
  const key = normalizeSnippet(input.snippet)
  const existingIndex = draft.extras.findIndex(
    (item) => normalizeSnippet(item.snippet) === key,
  )
  if (existingIndex >= 0) {
    const existing = draft.extras[existingIndex]!
    const updated = [...draft.extras]
    updated[existingIndex] = {
      ...existing,
      snippet: input.snippet,
      name: input.name,
      description: input.description,
      sourceValue: input.sourceValue,
    }
    draft = { ...draft, extras: updated, summaryError: 'none' }
    return
  }
  const id = `e-${extraIdCounter}` as ExtraFieldId
  extraIdCounter += 1
  draft = {
    ...draft,
    extras: [
      ...draft.extras,
      {
        id,
        snippet: input.snippet,
        name: input.name,
        description: input.description,
        sourceValue: input.sourceValue,
      },
    ],
    summaryError: 'none',
  }
}

export function removeExtra(id: ExtraFieldId): void {
  if (!draft) {
    return
  }
  draft = {
    ...draft,
    extras: draft.extras.filter((item) => item.id !== id),
  }
}

export function startFreshUploadDraft(provider: AnalysisProvider): void {
  draft = {
    ...emptyDraft(),
    providerUsed: provider,
    phase: 'holding',
  }
}