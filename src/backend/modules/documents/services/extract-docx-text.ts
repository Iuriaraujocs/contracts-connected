import { withSuperDocTextFromBuffer } from './superdoc-runtime.js'

export class DocxExtractionError extends Error {
  readonly name = 'DocxExtractionError'
}

export async function extractDocxPlainText(buffer: Buffer): Promise<string> {
  try {
    const text = await withSuperDocTextFromBuffer(buffer, (getText) =>
      getText(),
    )
    const trimmed = text.trim()
    if (trimmed.length === 0) {
      throw new DocxExtractionError('empty text')
    }
    return trimmed
  } catch (err) {
    if (err instanceof DocxExtractionError) {
      throw err
    }
    throw new DocxExtractionError('extraction failed', { cause: err })
  }
}
