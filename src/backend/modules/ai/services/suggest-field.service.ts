import type { PublishedCatalog } from '../catalog/load.js'
import { ProviderRegistry } from '../providers/provider-registry.js'
import type { AIProvider } from '../providers/types.js'
import {
  suggestFieldInternalRequestSchema,
  suggestFieldPublicRequestSchema,
} from '../schemas/suggest-field-request.js'
import { suggestFieldOutputSchema } from '../schemas/suggest-field-output.js'
import {
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'

export const MAX_SUGGEST_SNIPPET_LENGTH = 8000

export type SuggestFieldNameInput = {
  snippet: string
  provider: 'demo' | 'gemini' | 'groq'
}

export class SuggestFieldService {
  constructor(
    private readonly catalog: PublishedCatalog,
    private readonly registry: ProviderRegistry,
    private readonly getProvider?: (
      name: SuggestFieldNameInput['provider'],
    ) => AIProvider | null,
  ) {}

  async suggestInternalPayload(raw: unknown): Promise<{
    name: string
    description: string
  }> {
    const parsed = suggestFieldInternalRequestSchema.safeParse(raw)
    if (!parsed.success) {
      throw new ValidationError('Invalid suggest-field request payload.')
    }
    return this.suggest({ ...parsed.data, provider: 'demo' })
  }

  async suggest(input: SuggestFieldNameInput): Promise<{
    name: string
    description: string
  }> {
    const parsed = suggestFieldPublicRequestSchema.safeParse(input)
    if (!parsed.success) {
      throw new ValidationError('Invalid suggest-field request payload.')
    }

    const { snippet, provider } = parsed.data

    if (snippet.length > MAX_SUGGEST_SNIPPET_LENGTH) {
      throw new ProviderUnavailableError(
        'Snippet exceeds the maximum allowed length.',
      )
    }

    const providerImpl =
      this.getProvider?.(provider) ?? this.registry.resolve(provider)

    if (!providerImpl) {
      throw new ProviderUnavailableError(
        `Provider "${provider}" is not available.`,
      )
    }

    const result = await providerImpl.suggestField({
      snippet,
      catalog: this.catalog,
    })

    if (!result.ok) {
      throw new ProviderUnavailableError(
        'The suggestion provider could not produce a valid response.',
      )
    }

    const validated = suggestFieldOutputSchema.safeParse({
      name: result.name,
      description: result.description,
    })
    if (!validated.success) {
      throw new ProviderUnavailableError(
        'The suggestion provider returned an invalid payload.',
      )
    }

    return validated.data
  }
}