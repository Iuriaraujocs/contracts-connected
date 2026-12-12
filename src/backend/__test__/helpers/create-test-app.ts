import type { Application } from 'express'
import type { DocxEngine } from '../../modules/documents/ports/docx-engine.js'
import type { Analysis } from '../../modules/documents/ports/analysis.js'
import {
  createApp,
  resetAppCompositionForTests,
} from '../../app.js'
import {
  SqliteDatabase,
  bindSqliteDatabase,
  resetDbForTests,
  getDb,
} from '../../shared/db/connection.js'
import { createDocumentsModule, initDocuments } from '../../modules/documents/index.js'
import { createContractsModule } from '../../modules/contracts/index.js'
import { createAiModule, initAi } from '../../modules/ai/index.js'
import { AiAnalysisAdapter } from '../../modules/documents/infrastructure/ai-analysis-adapter.js'
import { createFakeDocxEngine } from '../setup-mocks.js'

export type TestAppOverrides = {
  docxEngine?: DocxEngine
  analysis?: Analysis
}

export function createTestApp(overrides: TestAppOverrides = {}): Application {
  resetAppCompositionForTests()
  resetDbForTests()

  const sqlite = new SqliteDatabase()
  sqlite.open()
  bindSqliteDatabase(sqlite)

  initAi()
  const ai = createAiModule()
  const analysis =
    overrides.analysis ??
    new AiAnalysisAdapter(ai.analyzeService, ai.suggestService)
  const docxEngine = overrides.docxEngine ?? createFakeDocxEngine()

  initDocuments(getDb())

  const documentsRouter = createDocumentsModule({
    db: getDb(),
    docxEngine,
    analysis,
  })
  const contractsRouter = createContractsModule({
    db: getDb(),
    docxEngine,
  })

  return createApp({ documentsRouter, contractsRouter, aiRouter: ai.router })
}