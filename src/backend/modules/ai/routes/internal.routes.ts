import { Router } from 'express'
import type { InternalAiController } from '../controllers/internal-ai.controller.js'

export function createInternalAiRouter(
  controller: InternalAiController,
): ReturnType<typeof Router> {
  const router = Router()
  router.post('/analyze', controller.analyze)
  router.post('/suggest-field', controller.suggestField)
  return router
}
