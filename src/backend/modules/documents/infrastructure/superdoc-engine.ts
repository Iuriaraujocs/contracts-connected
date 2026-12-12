import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  SuperDocClient,
  type SuperDocClientOptions,
  type SuperDocDocument,
} from '@superdoc/sdk'
import type { DocxEngine } from '../ports/docx-engine.js'
import { htmlToPlainText } from '../utils/html-to-plain-text.js'

const SHARED_CLIENT_OPTIONS = {
  startupTimeoutMs: 120_000,
  requestTimeoutMs: 120_000,
  watchdogTimeoutMs: 130_000,
} satisfies SuperDocClientOptions

type DocumentSession = {
  doc: SuperDocDocument
  workDir: string
  sourcePath: string
}

export class SuperDocEngine implements DocxEngine {
  private sharedClient: SuperDocClient | null = null
  private connectPromise: Promise<void> | null = null

  private async getSharedClient(): Promise<SuperDocClient> {
    if (!this.sharedClient) {
      this.sharedClient = new SuperDocClient(SHARED_CLIENT_OPTIONS)
    }
    if (!this.connectPromise) {
      const client = this.sharedClient
      this.connectPromise = client.connect().catch((err) => {
        this.connectPromise = null
        this.sharedClient = null
        throw err
      })
    }
    await this.connectPromise
    return this.sharedClient
  }

  async ensureReady(): Promise<void> {
    await this.getSharedClient()
  }

  private async withDocumentFromBuffer<T>(
    buffer: Buffer,
    run: (session: DocumentSession) => Promise<T>,
  ): Promise<T> {
    const client = await this.getSharedClient()
    const dir = await mkdtemp(join(tmpdir(), 'contracts-connected-docx-'))
    const sourcePath = join(dir, 'template.docx')
    await writeFile(sourcePath, buffer)

    const doc = await client.open({ doc: sourcePath })
    try {
      return await run({ doc, workDir: dir, sourcePath })
    } finally {
      await doc.close({ discard: true })
      await rm(dir, { recursive: true, force: true })
    }
  }

  async extractPlainText(buffer: Buffer): Promise<string> {
    const client = await this.getSharedClient()
    const dir = await mkdtemp(join(tmpdir(), 'contracts-connected-docx-'))
    const docPath = join(dir, 'upload.docx')
    await writeFile(docPath, buffer)

    const doc = await client.open({ doc: docPath })
    try {
      const text = htmlToPlainText(await doc.getHtml({}))
      const trimmed = text.trim()
      if (trimmed.length === 0) {
        throw new Error('empty text')
      }
      return trimmed
    } finally {
      await doc.close({ discard: true })
      await rm(dir, { recursive: true, force: true })
    }
  }

  async fillAndExport(
    buffer: Buffer,
    apply: (doc: SuperDocDocument) => Promise<void>,
  ): Promise<Buffer> {
    return this.withDocumentFromBuffer(buffer, async (session) => {
      await apply(session.doc)
      const outPath = join(session.workDir, 'generated.docx')
      await session.doc.save({ out: outPath, force: true })
      return readFile(outPath)
    })
  }
}