import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import type { DocxEngine } from '../ports/docx-engine.js'
import type { Analysis, AnalyzeSuccess } from '../ports/analysis.js'
import { parseAnalyzeProviderField } from '../schemas/analyze-multipart.js'
import {
  FileUnreadableError,
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'

export class AnalyzeUploadService {
  constructor(
    private readonly docxEngine: DocxEngine,
    private readonly analysis: Analysis,
  ) {}

  async analyzeUploaded(input: {
    buffer: Buffer
    provider: unknown
    fileName?: string
  }): Promise<AnalyzeSuccess> {
    if (input.buffer.length > MAX_DOCX_UPLOAD_BYTES) {
      throw new FileUnreadableError(
        'The uploaded file exceeds the maximum size.',
      )
    }

    const providerOutcome = parseAnalyzeProviderField(input.provider)
    if (!providerOutcome.ok) {
      if (providerOutcome.body.error.code === 'validation_error') {
        throw new ValidationError(providerOutcome.body.error.message)
      }
      throw new ProviderUnavailableError(providerOutcome.body.error.message)
    }

    let extractedText: string
    try {
      extractedText = await this.docxEngine.extractPlainText(input.buffer)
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
      throw new FileUnreadableError()
    }

    return this.analysis.analyze({
      provider: providerOutcome.provider,
      extractedText,
      fileName: input.fileName,
    })
  }
}