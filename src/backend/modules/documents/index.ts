import { Router } from 'express'
import { enforceTestEnvGuard } from './db/env-guard.js'
import { runMigrations } from './db/migrate.js'

export function initDocuments(): void {
  enforceTestEnvGuard()
  runMigrations()
}

export const documentsRouter = Router()
