import express, { type Request, type Response } from 'express'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { existsSync } from 'node:fs'
import type { HealthBody } from './shared/health.js'
import { documentsRouter } from './modules/documents/index.js'
import { aiRouter } from './modules/ai/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const staticDir = join(__dirname, '../../frontend/dist')
const indexPath = join(staticDir, 'index.html')

if (!existsSync(indexPath)) {
  process.stderr.write('Frontend build is missing.\n')
  process.exit(1)
}

const app = express()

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

app.use(express.static(staticDir, { index: 'index.html' }))

app.use((_req: Request, res: Response) => {
  res.status(404).end()
})

const server = app.listen(8080, '0.0.0.0', () => {
  // listening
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