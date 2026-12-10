import { Router } from 'express'
import { loadPublishedCatalog } from './catalog/load.js'
import { getPublishedCatalog, setPublishedCatalog } from './catalog/state.js'
import { internalAiRouter } from './routes/internal.js'
import {
  analyzeDocument,
  type AnalyzeDocumentInput,
  type AnalyzeDocumentResult,
} from './services/analyze.js'
import {
  suggestFieldName,
  type SuggestFieldNameInput,
  type SuggestFieldNameResult,
} from './services/suggest-field.js'

export type {
  AnalyzeDocumentInput,
  AnalyzeDocumentResult,
} from './services/analyze.js'
export type {
  SuggestFieldNameInput,
  SuggestFieldNameResult,
} from './services/suggest-field.js'

export { getPublishedCatalog } from './catalog/state.js'

export function initAi(): void {
  setPublishedCatalog(loadPublishedCatalog())
}

export async function analyzeDocumentFacade(
  input: AnalyzeDocumentInput,
): Promise<AnalyzeDocumentResult> {
  return analyzeDocument(input, { catalog: getPublishedCatalog() })
}

export async function suggestFieldFacade(
  input: SuggestFieldNameInput,
): Promise<SuggestFieldNameResult> {
  return suggestFieldName(input, { catalog: getPublishedCatalog() })
}

export const aiRouter = Router()
aiRouter.use('/internal/ai', internalAiRouter)
