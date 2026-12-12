import type { SuperDocDocument } from '@superdoc/sdk'

export type DocxEngine = {
  extractPlainText(buffer: Buffer): Promise<string>
  fillAndExport(
    buffer: Buffer,
    apply: (doc: SuperDocDocument) => Promise<void>,
  ): Promise<Buffer>
  ensureReady(): Promise<void>
}