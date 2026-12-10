import express, { type Application, type Request, type Response } from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { existsSync } from 'node:fs'
import type { HealthBody } from './shared/health.js'
import { documentsRouter, initDocuments } from './modules/documents/index.js'
import { ensureSuperDocReady } from './modules/documents/services/superdoc-runtime.js'
import { aiRouter, initAi } from './modules/ai/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const staticDir = join(__dirname, '../../frontend/dist')
const indexPath = join(staticDir, 'index.html')

function frontendDevUrl(): string | undefined {
  const value = process.env.FRONTEND_DEV_URL?.trim()
  return value === '' ? undefined : value
}

export function createApp(): Application {
  const app = express()
  app.use(express.json({ limit: '1mb' }))
  app.use(documentsRouter)
  app.use(aiRouter)

  app.get('/health', (_req: Request, res: Response) => {
    const body: HealthBody = {
      status: 'ok',
      documents: { mounted: true },
      ai: { mounted: true },
    }
    res.type('application/json; charset=utf-8').status(200).json(body)
  })

  const devUrl = frontendDevUrl()
  if (devUrl) {
    app.use(
      createProxyMiddleware({
        target: devUrl,
        changeOrigin: true,
        ws: true,
      }),
    )
  } else {
    app.use(express.static(staticDir, { index: 'index.html' }))
    app.use((_req: Request, res: Response) => {
      res.status(404).end()
    })
  }

  return app
}

export function bootstrapServices(): void {
  initDocuments()
  initAi()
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

  const app = createApp()
  const server = app.listen(8080, '0.0.0.0', () => {
    void ensureSuperDocReady().catch((err) => {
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
