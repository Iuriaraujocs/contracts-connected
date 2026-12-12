import { Router } from 'express'
import type Database from 'better-sqlite3'
import { enforceTestEnvGuard } from '../../shared/db/env-guard.js'
import { runMigrations } from '../../shared/db/migrate.js'
import type { DocxEngine } from './ports/docx-engine.js'
import type { Analysis } from './ports/analysis.js'
import { TemplateRepository } from './repositories/template.repository.js'
import { TemplateService } from './services/template.service.js'
import { AnalyzeUploadService } from './services/analyze-upload.service.js'
import { SuggestSnippetService } from './services/suggest-snippet.service.js'
import { AnalyzeTemplateController } from './controllers/analyze-template.controller.js'
import { SuggestFieldController } from './controllers/suggest-field.controller.js'
import { TemplatesController } from './controllers/templates.controller.js'
import { createTemplatesRoutes } from './routes/templates.routes.js'

export type DocumentsModuleDeps = {
  db: Database.Database
  docxEngine: DocxEngine
  analysis: Analysis
}

export function initDocuments(db: Database.Database): void {
  enforceTestEnvGuard()
  runMigrations(db)
}

export function createDocumentsModule(deps: DocumentsModuleDeps) {
  const repository = new TemplateRepository(deps.db)
  const templates = new TemplateService(repository)
  const analyzeUpload = new AnalyzeUploadService(deps.docxEngine, deps.analysis)
  const suggestSnippet = new SuggestSnippetService(deps.analysis)

  const router = Router()
  router.use(
    '/templates',
    createTemplatesRoutes({
      analyze: new AnalyzeTemplateController(analyzeUpload),
      suggestField: new SuggestFieldController(suggestSnippet),
      templates: new TemplatesController(templates),
    }),
  )

  return router
}
