import { Router } from 'express'
import { enforceTestEnvGuard } from './db/env-guard.js'
import { runMigrations } from './db/migrate.js'
import { templatesRouter } from './routes/templates.js'

export function initDocuments(): void {
  enforceTestEnvGuard()
  runMigrations()
}

export const documentsRouter = Router()
documentsRouter.use('/templates', templatesRouter)
