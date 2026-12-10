import type { PublishedCatalog } from '../catalog/load.js'
import { resolveProvider } from '../providers/registry.js'
import type { AIProvider } from '../providers/types.js'
import {
  suggestFieldInternalRequestSchema,
  suggestFieldPublicRequestSchema,
} from '../schemas/suggest-field-request.js'
import { suggestFieldOutputSchema } from '../schemas/suggest-field-output.js'

export const MAX_SUGGEST_SNIPPET_LENGTH = 8000

export type SuggestFieldNameInput = {
  snippet: string
  provider: 'demo' | 'gemini' | 'groq'
}

export type SuggestFieldNameSuccess = {
  name: string
  description: string
}

export type SuggestFieldNameFailure = {
  error: {
    code: 'validation_error' | 'provider_unavailable'
    message: string
  }
}

export type SuggestFieldNameResult =
  | { ok: true; body: SuggestFieldNameSuccess }
  | { ok: false; status: 400 | 422; body: SuggestFieldNameFailure }

export type SuggestFieldServiceDeps = {
  catalog: PublishedCatalog
  resolveProvider?: typeof resolveProvider
  getProvider?: (name: SuggestFieldNameInput['provider']) => AIProvider | null
}

export async function suggestFieldName(
  raw: unknown,
  deps: SuggestFieldServiceDeps,
): Promise<SuggestFieldNameResult> {
  const parsed = suggestFieldPublicRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      body: {
        error: {
          code: 'validation_error',
          message: 'Invalid suggest-field request payload.',
        },
      },
    }
  }

  const { snippet, provider } = parsed.data

  if (snippet.length > MAX_SUGGEST_SNIPPET_LENGTH) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'Snippet exceeds the maximum allowed length.',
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

  const result = await providerImpl.suggestField({
    snippet,
    catalog: deps.catalog,
  })

  if (!result.ok) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'The suggestion provider could not produce a valid response.',
        },
      },
    }
  }

  const validated = suggestFieldOutputSchema.safeParse({
    name: result.name,
    description: result.description,
  })
  if (!validated.success) {
    return {
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'The suggestion provider returned an invalid payload.',
        },
      },
    }
  }

  return { ok: true, body: validated.data }
}

export async function suggestFieldInternal(
  raw: unknown,
  deps: SuggestFieldServiceDeps,
): Promise<SuggestFieldNameResult> {
  const parsed = suggestFieldInternalRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      body: {
        error: {
          code: 'validation_error',
          message: 'Invalid suggest-field request payload.',
        },
      },
    }
  }

  return suggestFieldName({ ...parsed.data, provider: 'demo' }, deps)
}