import type { PublishedCatalog } from '../catalog/load.js'
import type { Suggestion } from '../schemas/suggestions.js'

export type AnalyzeInput = {
  extractedText: string
  catalog: PublishedCatalog
  fileName?: string
}

export type AnalyzeResult =
  | { ok: true; suggestions: Suggestion[]; standIn?: boolean }
  | { ok: false; code: 'provider_unavailable' }

export type SuggestFieldInput = {
  snippet: string
  catalog: PublishedCatalog
}

export type SuggestFieldProviderResult =
  | { ok: true; name: string; description: string }
  | { ok: false; code: 'provider_unavailable' }

export type AIProvider = {
  analyze(input: AnalyzeInput): Promise<AnalyzeResult>
  suggestField(input: SuggestFieldInput): Promise<SuggestFieldProviderResult>
}
