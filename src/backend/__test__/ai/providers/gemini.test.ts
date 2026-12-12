import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'
import { isGeminiConfigured, geminiProvider } from '../../../modules/ai/providers/gemini.js'

const generateTextMock = vi.fn()

vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>()
  return {
    ...actual,
    generateText: (...args: unknown[]) => generateTextMock(...args),
  }
})

describe('GeminiProvider', () => {
  const catalog = loadPublishedCatalog()

  beforeEach(() => {
    generateTextMock.mockReset()
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY
    delete process.env.GEMINI_MODEL
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reports unavailable when API key is missing', () => {
    expect(isGeminiConfigured()).toBe(false)
  })

  it('calls generateText with maxRetries 0', async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-key'
    generateTextMock.mockResolvedValue({
      output: {
        suggestions: [
          {
            snippet: '$1',
            name: 'scope_amount',
            description: 'Amount',
            uncertainName: false,
          },
        ],
      },
    })

    const outcome = await geminiProvider.analyze({
      catalog,
      extractedText: 'Subcontract total $1,000',
    })

    expect(outcome.ok).toBe(true)
    expect(generateTextMock).toHaveBeenCalledOnce()
    const call = generateTextMock.mock.calls[0]?.[0] as { maxRetries: number }
    expect(call.maxRetries).toBe(0)
  })

  it('maps invalid model output to provider_unavailable', async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-key'
    generateTextMock.mockResolvedValue({
      output: { suggestions: 'not-an-array' },
    })

    const outcome = await geminiProvider.analyze({
      catalog,
      extractedText: 'text',
    })
    expect(outcome.ok).toBe(false)
    if (outcome.ok) {
      return
    }
    expect(outcome.code).toBe('provider_unavailable')
  })
})
