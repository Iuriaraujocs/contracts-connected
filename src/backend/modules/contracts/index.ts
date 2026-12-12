import { Router } from 'express'
import type Database from 'better-sqlite3'
import type { DocxEngine } from '../documents/ports/docx-engine.js'
import { TemplateRepository } from '../documents/repositories/template.repository.js'
import { GenerateDocxService } from './services/generate-docx.service.js'
import { ContractsController } from './controllers/contracts.controller.js'
import { createContractsRoutes } from './routes/contracts.routes.js'

export type ContractsModuleDeps = {
  db: Database.Database
  docxEngine: DocxEngine
}

export function createContractsModule(deps: ContractsModuleDeps) {
  const repository = new TemplateRepository(deps.db)
  const generateDocx = new GenerateDocxService(repository, deps.docxEngine)
  const router = Router()
  router.use(
    '/contracts',
    createContractsRoutes(new ContractsController(generateDocx)),
  )
  return router
}
