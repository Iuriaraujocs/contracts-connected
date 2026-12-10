import type { PublishedCatalog } from '../catalog/load.js'
import { analyzeRequestSchema } from '../schemas/analyze-request.js'
import { suggestionsOutputSchema } from '../schemas/suggestions.js'
import { resolveProvider } from '../providers/registry.js'
import type { AIProvider } from '../providers/types.js'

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

export type AnalyzeDocumentFailure = {
  error: {
    code: 'validation_error' | 'provider_unavailable'
    message: string
  }
}

export type AnalyzeDocumentResult =
  | { ok: true; body: AnalyzeDocumentSuccess }
  | { ok: false; status: 400 | 422; body: AnalyzeDocumentFailure }

export type AnalyzeServiceDeps = {
  catalog: PublishedCatalog
  resolveProvider?: typeof resolveProvider
  getProvider?: (name: AnalyzeDocumentInput['provider']) => AIProvider | null
}

export async function analyzeDocument(
  raw: unknown,
  deps: AnalyzeServiceDeps,
): Promise<AnalyzeDocumentResult> {
  const parsed = analyzeRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      body: {
        error: {
          code: 'validation_error',
          message: 'Invalid analyze request payload.',
        },
      },
    }
  }

  const { provider, extractedText, fileName } = parsed.data

  if (extractedText.length > MAX_EXTRACTED_TEXT_LENGTH) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'Extracted text exceeds the maximum allowed length.',
        },
      },
    }
  }

  const resolver = deps.resolveProvider ?? resolveProvider
  const providerImpl = deps.getProvider?.(provider) ?? resolver(provider)

  if (!providerImpl) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: `Provider "${provider}" is not available.`,
        },
      },
    }
  }

  const result = await providerImpl.analyze({
    extractedText,
    catalog: deps.catalog,
    fileName,
  })

  if (!result.ok) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'The analysis provider could not produce a valid response.',
        },
      },
    }
  }

  const validated = suggestionsOutputSchema.safeParse({
    suggestions: result.suggestions,
  })
  if (!validated.success) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'The analysis provider returned an invalid payload.',
        },
      },
    }
  }

  return {
    ok: true,
    body: {
      ...validated.data,
      standIn: result.standIn === true,
    },
  }
}
