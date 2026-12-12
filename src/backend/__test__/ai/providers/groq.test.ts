import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'
import { isGroqConfigured, groqProvider } from '../../../modules/ai/providers/groq.js'

const generateTextMock = vi.fn()

vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>()
  return {
    ...actual,
    generateText: (...args: unknown[]) => generateTextMock(...args),
  }
})

describe('GroqProvider', () => {
  const catalog = loadPublishedCatalog()

  beforeEach(() => {
    generateTextMock.mockReset()
    delete process.env.GROQ_API_KEY
    delete process.env.GROQ_MODEL
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reports unavailable when API key is missing', () => {
    expect(isGroqConfigured()).toBe(false)
  })

  it('calls generateText with maxRetries 0', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    generateTextMock.mockResolvedValue({
      output: {
        suggestions: [
          {
            snippet: 'ABC-1',
            name: 'scope_contract_number',
            description: 'Number',
            uncertainName: false,
          },
        ],
      },
    })

    const outcome = await groqProvider.analyze({
      catalog,
      extractedText: 'Subcontract No. ABC-1',
    })

    expect(outcome.ok).toBe(true)
    expect(generateTextMock).toHaveBeenCalledOnce()
    const call = generateTextMock.mock.calls[0]?.[0] as { maxRetries: number }
    expect(call.maxRetries).toBe(0)
  })
})
