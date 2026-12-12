import { Router } from 'express'
import type { ContractsController } from '../controllers/contracts.controller.js'

export function createContractsRoutes(
  controller: ContractsController,
): ReturnType<typeof Router> {
  const router = Router()
  router.post('/:templateId', controller.handle)
  return router
}
