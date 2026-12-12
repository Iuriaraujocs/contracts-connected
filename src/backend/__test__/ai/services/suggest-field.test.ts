import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'
import type { AIProvider } from '../../../modules/ai/providers/types.js'
import {
  MAX_SUGGEST_SNIPPET_LENGTH,
  SuggestFieldService,
} from '../../../modules/ai/services/suggest-field.service.js'
import { ProviderRegistry } from '../../../modules/ai/providers/provider-registry.js'
import {
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'

describe('SuggestFieldService', () => {
  const catalog = loadPublishedCatalog()
  const registry = new ProviderRegistry()

  function service(getProvider?: (name: 'demo' | 'gemini' | 'groq') => AIProvider | null) {
    return new SuggestFieldService(catalog, registry, getProvider)
  }

  it('returns demo suggestion for amount snippet', async () => {
    const outcome = await service().suggest({
      snippet: '$12,000.00',
      provider: 'demo',
    })
    expect(outcome.name).toBe('scope_amount')
    expect(outcome.description).toBeTruthy()
  })

  it('rejects empty snippet', async () => {
    await expect(
      service().suggest({ snippet: '   ', provider: 'demo' }),
    ).rejects.toBeInstanceOf(ValidationError)
  })

  it('rejects snippet above 8000 characters', async () => {
    await expect(
      service().suggest({
        snippet: 'x'.repeat(MAX_SUGGEST_SNIPPET_LENGTH + 1),
        provider: 'demo',
      }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })

  it('maps provider failure to provider_unavailable', async () => {
    const mockProvider: AIProvider = {
      async analyze() {
        return { ok: false, code: 'provider_unavailable' }
      },
      async suggestField() {
        return { ok: false, code: 'provider_unavailable' }
      },
    }

    await expect(
      service(() => mockProvider).suggest({
        snippet: 'custom text',
        provider: 'demo',
      }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })
})