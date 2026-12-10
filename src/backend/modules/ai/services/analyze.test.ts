import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../catalog/load.js'
import { analyzeDocument, MAX_EXTRACTED_TEXT_LENGTH } from './analyze.js'
import type { AIProvider } from '../providers/types.js'

describe('analyzeDocument service', () => {
  const catalog = loadPublishedCatalog()

  it('rejects payloads longer than the context ceiling', async () => {
    const longText = 'a'.repeat(MAX_EXTRACTED_TEXT_LENGTH + 1)
    const outcome = await analyzeDocument(
      { provider: 'demo', extractedText: longText },
      { catalog },
    )
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.status).toBe(422)
    expect(outcome.body.error.code).toBe('provider_unavailable')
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

    const outcome = await analyzeDocument(
      { provider: 'demo', extractedText: 'Contract body' },
      {
        catalog,
        getProvider: () => brokenProvider,
      },
    )
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.body.error.code).toBe('provider_unavailable')
  })

  it('returns gemini as unavailable in this batch', async () => {
    const outcome = await analyzeDocument(
      { provider: 'gemini', extractedText: 'text' },
      { catalog },
    )
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.status).toBe(422)
    }
  })
})
