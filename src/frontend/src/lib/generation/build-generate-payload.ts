import type { GenerationSession } from '../../generation/useGenerationSession.js'

const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

export type GeneratePayload = {
  values: Record<string, string>
}

export function buildGeneratePayload(
  session: GenerationSession,
): GeneratePayload {
  const allowed = new Set(session.mergeFields.map((field) => field.name))
  const values: Record<string, string> = {}

  for (const [key, raw] of Object.entries(session.values)) {
    if (!allowed.has(key) || key === SCOPE_AMOUNT_IN_WORDS) {
      continue
    }
    const trimmed = String(raw).trim()
    if (trimmed !== '') {
      values[key] = trimmed
    }
  }

  return { values }
}