import express, {
  type Application,
  type NextFunction,
  type Request,
  type Response,
  type Router,
} from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { existsSync } from 'node:fs'
import type { HealthBody } from './shared/health.js'
import { domainErrorHandler } from './shared/error-handler.js'
import {
  SqliteDatabase,
  bindSqliteDatabase,
  getDb,
} from './shared/db/connection.js'
import {
  createDocumentsModule,
  initDocuments,
} from './modules/documents/index.js'
import { SuperDocEngine } from './modules/documents/infrastructure/superdoc-engine.js'
import { AiAnalysisAdapter } from './modules/documents/infrastructure/ai-analysis-adapter.js'
import { createAiModule, initAi } from './modules/ai/index.js'
import { createContractsModule } from './modules/contracts/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const staticDir = join(__dirname, '../../frontend/dist')
const indexPath = join(staticDir, 'index.html')

let sqliteDatabase: SqliteDatabase | null = null
let defaultDocumentsRouter: Router | null = null
let defaultContractsRouter: Router | null = null
let defaultAiRouter: Router | null = null
let productionDocxEngine: SuperDocEngine | null = null

function frontendDevUrl(): string | undefined {
  const value = process.env.FRONTEND_DEV_URL?.trim()
  return value === '' ? undefined : value
}

export type CreateAppOptions = {
  documentsRouter: Router
  contractsRouter: Router
  aiRouter: Router
}

export function createApp(options: CreateAppOptions): Application {
  const app = express()
  app.use(express.json({ limit: '1mb' }))

  const devUrl = frontendDevUrl()
  const viteProxy = devUrl
    ? createProxyMiddleware({
        target: devUrl,
        changeOrigin: true,
        ws: true,
      })
    : null

  // Navigation gate: a page load (GET accepting HTML) must reach the SPA
  // shell before the API routers, whose /templates and /contracts mounts
  // would otherwise swallow direct visits to the clean client paths.
  // API fetches do not send Accept: text/html, so they pass through.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || req.path === '/health') {
      next()
      return
    }
    const accept = req.headers.accept ?? ''
    if (!accept.includes('text/html')) {
      next()
      return
    }
    if (viteProxy) {
      viteProxy(req, res, next)
      return
    }
    res.sendFile(indexPath)
  })

  app.use(options.documentsRouter)
  app.use(options.contractsRouter)
  app.use(options.aiRouter)

  app.get('/health', (_req: Request, res: Response) => {
    const body: HealthBody = {
      status: 'ok',
      documents: { mounted: true },
      ai: { mounted: true },
    }
    res.type('application/json; charset=utf-8').status(200).json(body)
  })

  if (viteProxy) {
    app.use(viteProxy)
  } else {
    app.use(express.static(staticDir, { index: 'index.html' }))
    app.use((_req: Request, res: Response) => {
      res.status(404).end()
    })
  }

  app.use(domainErrorHandler)

  return app
}

function ensureProductionStack(): {
  documentsRouter: Router
  contractsRouter: Router
  aiRouter: Router
} {
  if (defaultDocumentsRouter && defaultContractsRouter && defaultAiRouter) {
    return {
      documentsRouter: defaultDocumentsRouter,
      contractsRouter: defaultContractsRouter,
      aiRouter: defaultAiRouter,
    }
  }

  if (!sqliteDatabase) {
    sqliteDatabase = new SqliteDatabase()
    sqliteDatabase.open()
    bindSqliteDatabase(sqliteDatabase)
  }

  initAi()
  const ai = createAiModule()
  const analysis = new AiAnalysisAdapter(ai.analyzeService, ai.suggestService)

  if (!productionDocxEngine) {
    productionDocxEngine = new SuperDocEngine()
  }

  initDocuments(getDb())

  defaultDocumentsRouter = createDocumentsModule({
    db: getDb(),
    docxEngine: productionDocxEngine,
    analysis,
  })
  defaultContractsRouter = createContractsModule({
    db: getDb(),
    docxEngine: productionDocxEngine,
  })
  defaultAiRouter = ai.router

  return {
    documentsRouter: defaultDocumentsRouter,
    contractsRouter: defaultContractsRouter,
    aiRouter: defaultAiRouter,
  }
}

export function resetAppCompositionForTests(): void {
  defaultDocumentsRouter = null
  defaultContractsRouter = null
  defaultAiRouter = null
  sqliteDatabase = null
  productionDocxEngine = null
}

export function bootstrapServices(): void {
  ensureProductionStack()
}

export function createDefaultApp(): Application {
  const routers = ensureProductionStack()
  return createApp(routers)
}

function startServer(): void {
  if (!frontendDevUrl() && !existsSync(indexPath)) {
    process.stderr.write(
      'Frontend build is missing. Run npm run build or set FRONTEND_DEV_URL for Vite dev.\n',
    )
    process.exit(1)
  }

  try {
    bootstrapServices()
  } catch (err) {
    process.stderr.write(String(err))
    process.exit(1)
  }

  const app = createDefaultApp()
  const server = app.listen(8080, '0.0.0.0', () => {
    void productionDocxEngine?.ensureReady().catch((err) => {
      process.stderr.write(
        `[documents] SuperDoc warmup failed: ${
          err instanceof Error ? err.message : String(err)
        }\n`,
      )
    })
  })

  server.on('error', (err: Error) => {
    process.stderr.write(String(err))
    process.exit(1)
  })

  function shutdown() {
    server.close(() => {
      sqliteDatabase?.close()
      process.exit(0)
    })
  }

  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

const isMain =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])

if (isMain) {
  startServer()
}