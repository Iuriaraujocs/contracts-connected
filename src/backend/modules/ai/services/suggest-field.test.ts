import { describe, expect, it, vi } from 'vitest'
import { loadPublishedCatalog } from '../catalog/load.js'
import type { AIProvider } from '../providers/types.js'
import {
  MAX_SUGGEST_SNIPPET_LENGTH,
  suggestFieldName,
} from './suggest-field.js'

describe('suggestFieldName', () => {
  const catalog = loadPublishedCatalog()

  it('returns demo suggestion for amount snippet', async () => {
    const outcome = await suggestFieldName(
      { snippet: '$12,000.00', provider: 'demo' },
      { catalog },
    )
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(outcome.body.name).toBe('scope_amount')
    expect(outcome.body.description).toBeTruthy()
  })

  it('rejects empty snippet', async () => {
    const outcome = await suggestFieldName(
      { snippet: '   ', provider: 'demo' },
      { catalog },
    )
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.body.error.code).toBe('validation_error')
  })

  it('rejects snippet above 8000 characters', async () => {
    const outcome = await suggestFieldName(
      { snippet: 'x'.repeat(MAX_SUGGEST_SNIPPET_LENGTH + 1), provider: 'demo' },
      { catalog },
    )
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.body.error.code).toBe('provider_unavailable')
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

    const outcome = await suggestFieldName(
      { snippet: 'custom text', provider: 'demo' },
      {
        catalog,
        getProvider: () => mockProvider,
      },
    )
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.body.error.code).toBe('provider_unavailable')
  })
})