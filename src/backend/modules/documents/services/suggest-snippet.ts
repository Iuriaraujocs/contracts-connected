import {
  suggestFieldFacade,
  type SuggestFieldNameResult,
} from '../../ai/index.js'
import {
  providerUnavailableError,
  validationError,
  type DocumentErrorBody,
} from '../errors.js'

export type SuggestSnippetOutcome =
  | { ok: true; status: 200; body: { name: string; description: string } }
  | { ok: false; status: 422 | 500; body: DocumentErrorBody }

export async function suggestSnippet(input: {
  snippet: string
  provider: 'demo' | 'gemini' | 'groq'
}): Promise<SuggestSnippetOutcome> {
  const outcome: SuggestFieldNameResult = await suggestFieldFacade(input)
  if (!outcome.ok) {
    if (outcome.body.error.code === 'validation_error') {
      return { ok: false, status: 422, body: validationError(outcome.body.error.message) }
    }
    return { ok: false, status: 422, body: providerUnavailableError(outcome.body.error.message) }
  }
  return { ok: true, status: 200, body: outcome.body }
}