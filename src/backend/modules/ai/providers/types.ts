import type { PublishedCatalog } from '../catalog/load.js'
import type { Suggestion } from '../schemas/suggestions.js'

export type AnalyzeInput = {
  extractedText: string
  catalog: PublishedCatalog
}

export type AnalyzeResult =
  | { ok: true; suggestions: Suggestion[] }
  | { ok: false; code: 'provider_unavailable' }

export type AIProvider = {
  analyze(input: AnalyzeInput): Promise<AnalyzeResult>
}
