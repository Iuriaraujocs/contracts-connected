import { z } from 'zod'
import {
  validationError,
  type DocumentErrorBody,
} from '../../documents/border-errors.js'

const generateBodySchema = z
  .object({
    values: z.record(z.string(), z.string()),
  })
  .strict()

export type GenerateBody = z.infer<typeof generateBodySchema>

export type ParseGenerateBodyOutcome =
  { ok: true; data: GenerateBody } | { ok: false; body: DocumentErrorBody }

export function parseGenerateBody(raw: unknown): ParseGenerateBodyOutcome {
  const parsed = generateBodySchema.safeParse(raw)
  if (parsed.success) {
    return { ok: true, data: parsed.data }
  }

  return {
    ok: false,
    body: validationError('The generate request body is invalid.'),
  }
}
