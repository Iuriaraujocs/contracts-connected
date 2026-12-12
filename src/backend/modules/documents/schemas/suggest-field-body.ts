import { suggestFieldPublicRequestSchema } from '../../ai/schemas/suggest-field-request.js'
import { validationError, type DocumentErrorBody } from '../border-errors.js'

export function parseSuggestFieldBody(
  raw: unknown,
):
  | { ok: true; data: { snippet: string; provider: 'demo' | 'gemini' | 'groq' } }
  | { ok: false; body: DocumentErrorBody } {
  const parsed = suggestFieldPublicRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      body: validationError('snippet and provider are required.'),
    }
  }
  return { ok: true, data: parsed.data }
}