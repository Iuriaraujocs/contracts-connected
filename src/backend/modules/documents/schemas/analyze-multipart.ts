import { z } from 'zod'
import { providerUnavailableError, validationError } from '../border-errors.js'

export const analyzeProviderSchema = z.enum(['demo', 'gemini', 'groq'])

export type AnalyzeProvider = z.infer<typeof analyzeProviderSchema>

export function parseAnalyzeProviderField(
  raw: unknown,
):
  | { ok: true; provider: AnalyzeProvider }
  | { ok: false; body: ReturnType<typeof providerUnavailableError> } {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return {
      ok: false,
      body: providerUnavailableError('A valid provider is required.'),
    }
  }
  const parsed = analyzeProviderSchema.safeParse(raw.trim())
  if (!parsed.success) {
    return {
      ok: false,
      body: validationError('A valid provider is required.'),
    }
  }
  return { ok: true, provider: parsed.data }
}
