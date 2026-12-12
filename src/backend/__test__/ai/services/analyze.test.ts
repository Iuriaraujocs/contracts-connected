import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'
import {
  AnalyzeService,
  MAX_EXTRACTED_TEXT_LENGTH,
} from '../../../modules/ai/services/analyze.service.js'
import { ProviderRegistry } from '../../../modules/ai/providers/provider-registry.js'
import type { AIProvider } from '../../../modules/ai/providers/types.js'
import { ProviderUnavailableError } from '../../../shared/errors.js'

describe('AnalyzeService', () => {
  const catalog = loadPublishedCatalog()
  const registry = new ProviderRegistry()

  function analyzeService(getProvider?: (name: 'demo' | 'gemini' | 'groq') => AIProvider | null) {
    return new AnalyzeService(catalog, registry, getProvider)
  }

  it('rejects payloads longer than the context ceiling', async () => {
    const longText = 'a'.repeat(MAX_EXTRACTED_TEXT_LENGTH + 1)
    await expect(
      analyzeService().analyze({ provider: 'demo', extractedText: longText }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })

  it('maps invalid provider output to provider_unavailable', async () => {
    const brokenProvider: AIProvider = {
      async analyze() {
        return {
          ok: true,
          suggestions: [
            {
              snippet: 'x',
              name: 'scope_amount',
              description: 'd',
              uncertainName: 'invalid' as unknown as boolean,
            },
          ],
        }
      },
      async suggestField() {
        return { ok: false, code: 'provider_unavailable' }
      },
    }

    await expect(
      analyzeService(() => brokenProvider).analyze({
        provider: 'demo',
        extractedText: 'Contract body',
      }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })

  it('treats gemini as unavailable when not configured', async () => {
    await expect(
      analyzeService().analyze({ provider: 'gemini', extractedText: 'text' }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })
})