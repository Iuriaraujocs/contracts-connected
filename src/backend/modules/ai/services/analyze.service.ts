import type { PublishedCatalog } from '../catalog/load.js'
import { analyzeRequestSchema } from '../schemas/analyze-request.js'
import { suggestionsOutputSchema } from '../schemas/suggestions.js'
import { ProviderRegistry } from '../providers/provider-registry.js'
import type { AIProvider } from '../providers/types.js'
import {
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'

export const MAX_EXTRACTED_TEXT_LENGTH = 8000

export type AnalyzeDocumentInput = {
  provider: 'demo' | 'gemini' | 'groq'
  extractedText: string
  fileName?: string
}

export type AnalyzeDocumentSuccess = {
  suggestions: Array<{
    snippet: string
    name: string
    description: string
    uncertainName: boolean
  }>
  standIn: boolean
}

export class AnalyzeService {
  constructor(
    private readonly catalog: PublishedCatalog,
    private readonly registry: ProviderRegistry,
    private readonly getProvider?: (
      name: AnalyzeDocumentInput['provider'],
    ) => AIProvider | null,
  ) {}

  async analyzePayload(raw: unknown): Promise<AnalyzeDocumentSuccess> {
    const parsed = analyzeRequestSchema.safeParse(raw)
    if (!parsed.success) {
      throw new ValidationError('Invalid analyze request payload.')
    }
    return this.analyze(parsed.data)
  }

  async analyze(input: AnalyzeDocumentInput): Promise<AnalyzeDocumentSuccess> {
    if (input.extractedText.length > MAX_EXTRACTED_TEXT_LENGTH) {
      throw new ProviderUnavailableError(
        'Extracted text exceeds the maximum allowed length.',
      )
    }

    const providerImpl =
      this.getProvider?.(input.provider) ?? this.registry.resolve(input.provider)

    if (!providerImpl) {
      throw new ProviderUnavailableError(
        `Provider "${input.provider}" is not available.`,
      )
    }

    const result = await providerImpl.analyze({
      extractedText: input.extractedText,
      catalog: this.catalog,
      fileName: input.fileName,
    })

    if (!result.ok) {
      throw new ProviderUnavailableError(
        'The analysis provider could not produce a valid response.',
      )
    }

    const validated = suggestionsOutputSchema.safeParse({
      suggestions: result.suggestions,
    })
    if (!validated.success) {
      throw new ProviderUnavailableError(
        'The analysis provider returned an invalid payload.',
      )
    }

    return {
      ...validated.data,
      standIn: result.standIn === true,
    }
  }
}