import { Router } from 'express'
import { loadPublishedCatalog } from './catalog/load.js'
import { getPublishedCatalog, setPublishedCatalog } from './catalog/state.js'
import { ProviderRegistry } from './providers/provider-registry.js'
import { AnalyzeService } from './services/analyze.service.js'
import { SuggestFieldService } from './services/suggest-field.service.js'
import { InternalAiController } from './controllers/internal-ai.controller.js'
import { createInternalAiRouter } from './routes/internal.routes.js'
export { AnalyzeService } from './services/analyze.service.js'
export { SuggestFieldService } from './services/suggest-field.service.js'
export { ProviderRegistry } from './providers/provider-registry.js'
export { getPublishedCatalog } from './catalog/state.js'

export function initAi(): void {
  setPublishedCatalog(loadPublishedCatalog())
}

export type AiModule = {
  router: ReturnType<typeof Router>
  analyzeService: AnalyzeService
  suggestService: SuggestFieldService
}

export function createAiModule(): AiModule {
  const catalog = getPublishedCatalog()
  const registry = new ProviderRegistry()
  const analyzeService = new AnalyzeService(catalog, registry)
  const suggestService = new SuggestFieldService(catalog, registry)
  const router = Router()
  router.use(
    '/internal/ai',
    createInternalAiRouter(
      new InternalAiController(analyzeService, suggestService),
    ),
  )

  return { router, analyzeService, suggestService }
}