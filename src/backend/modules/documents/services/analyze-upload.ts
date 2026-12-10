import {
  analyzeDocumentFacade,
  type AnalyzeDocumentResult,
} from '../../ai/index.js'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import { fileUnreadableError, providerUnavailableError } from '../errors.js'
import { parseAnalyzeProviderField } from '../schemas/analyze-multipart.js'
import { extractDocxPlainText } from './extract-docx-text.js'

export type AnalyzeUploadSuccess = Extract<
  AnalyzeDocumentResult,
  { ok: true }
>['body']

export type AnalyzeUploadOutcome =
  | { ok: true; status: 200; body: AnalyzeUploadSuccess }
  | {
      ok: false
      status: 422
      body: { error: { code: string; message: string } }
    }

export type AnalyzeUploadDeps = {
  analyze: typeof analyzeDocumentFacade
  extractText: typeof extractDocxPlainText
}

const defaultDeps: AnalyzeUploadDeps = {
  analyze: analyzeDocumentFacade,
  extractText: extractDocxPlainText,
}

export async function analyzeUploadedDocx(
  input: { buffer: Buffer; provider: unknown; fileName?: string },
  deps: AnalyzeUploadDeps = defaultDeps,
): Promise<AnalyzeUploadOutcome> {
  if (input.buffer.length > MAX_DOCX_UPLOAD_BYTES) {
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError('The uploaded file exceeds the maximum size.'),
    }
  }

  const providerOutcome = parseAnalyzeProviderField(input.provider)
  if (!providerOutcome.ok) {
    return { ok: false, status: 422, body: providerOutcome.body }
  }

  let extractedText: string
  try {
    extractedText = await deps.extractText(input.buffer)
  } catch (err) {
    if (process.env.APP_ENV !== 'test') {
      const detail =
        err instanceof Error && err.cause instanceof Error
          ? err.cause.message
          : err instanceof Error
            ? err.message
            : String(err)
      process.stderr.write(`[documents] DOCX extraction failed: ${detail}\n`)
    }
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError(),
    }
  }

  const facadeOutcome = await deps.analyze({
    provider: providerOutcome.provider,
    extractedText,
    fileName: input.fileName,
  })

  if (!facadeOutcome.ok) {
    return {
      ok: false,
      status: facadeOutcome.status === 400 ? 422 : facadeOutcome.status,
      body:
        facadeOutcome.body.error.code === 'validation_error'
          ? providerUnavailableError()
          : facadeOutcome.body,
    }
  }

  return { ok: true, status: 200, body: facadeOutcome.body }
}
