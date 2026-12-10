import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  SuperDocClient,
  type SuperDocClientOptions,
  type SuperDocDocument,
} from '@superdoc/sdk'
import { htmlToPlainText } from './html-to-plain-text.js'

/** CLI cold start in Docker often exceeds the SDK default 5s `host.capabilities` budget. */
const SHARED_CLIENT_OPTIONS = {
  startupTimeoutMs: 120_000,
  requestTimeoutMs: 120_000,
  watchdogTimeoutMs: 130_000,
} satisfies SuperDocClientOptions

let sharedClient: SuperDocClient | null = null
let connectPromise: Promise<void> | null = null

async function getSharedClient(): Promise<SuperDocClient> {
  if (!sharedClient) {
    sharedClient = new SuperDocClient(SHARED_CLIENT_OPTIONS)
  }
  if (!connectPromise) {
    const client = sharedClient
    connectPromise = client.connect().catch((err) => {
      connectPromise = null
      sharedClient = null
      throw err
    })
  }
  await connectPromise
  return sharedClient
}

/** Pre-connect SuperDoc so the first analyze upload does not pay cold-start latency. */
export async function ensureSuperDocReady(): Promise<void> {
  await getSharedClient()
}

export type SuperDocDocumentSession = {
  doc: SuperDocDocument
  workDir: string
  sourcePath: string
}

export async function withSuperDocDocumentFromBuffer<T>(
  buffer: Buffer,
  run: (session: SuperDocDocumentSession) => Promise<T>,
): Promise<T> {
  const client = await getSharedClient()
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

export async function exportSuperDocDocumentToBuffer(
  session: SuperDocDocumentSession,
): Promise<Buffer> {
  const outPath = join(session.workDir, 'generated.docx')
  await session.doc.save({ out: outPath, force: true })
  return readFile(outPath)
}

export async function withSuperDocTextFromBuffer(
  buffer: Buffer,
  readText: (getText: () => Promise<string>) => Promise<string>,
): Promise<string> {
  const client = await getSharedClient()
  const dir = await mkdtemp(join(tmpdir(), 'contracts-connected-docx-'))
  const docPath = join(dir, 'upload.docx')
  await writeFile(docPath, buffer)

  const doc = await client.open({ doc: docPath })
  try {
    return await readText(async () => htmlToPlainText(await doc.getHtml({})))
  } finally {
    await doc.close({ discard: true })
    await rm(dir, { recursive: true, force: true })
  }
}

export async function disposeSuperDocRuntime(): Promise<void> {
  if (sharedClient) {
    await sharedClient.dispose()
    sharedClient = null
    connectPromise = null
  }
}
