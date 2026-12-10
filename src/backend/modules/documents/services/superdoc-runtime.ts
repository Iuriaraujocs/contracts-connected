import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SuperDocClient } from '@superdoc/sdk'

let sharedClient: SuperDocClient | null = null
let connectPromise: Promise<void> | null = null

async function getSharedClient(): Promise<SuperDocClient> {
  if (!sharedClient) {
    sharedClient = new SuperDocClient()
  }
  if (!connectPromise) {
    connectPromise = sharedClient.connect()
  }
  await connectPromise
  return sharedClient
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
    return await readText(async () => doc.getText({}))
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
