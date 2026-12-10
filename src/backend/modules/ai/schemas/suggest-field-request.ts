import { z } from 'zod'

export const suggestFieldInternalRequestSchema = z.object({
  snippet: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, 'Snippet is required.'),
})

export type SuggestFieldInternalRequest = z.infer<
  typeof suggestFieldInternalRequestSchema
>

export const suggestFieldPublicRequestSchema = z.object({
  snippet: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, 'Snippet is required.'),
  provider: z.enum(['demo', 'gemini', 'groq']),
})

export type SuggestFieldPublicRequest = z.infer<
  typeof suggestFieldPublicRequestSchema
>