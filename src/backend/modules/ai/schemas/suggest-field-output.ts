import { z } from 'zod'

export const suggestFieldOutputSchema = z.object({
  name: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0),
  description: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0),
})

export type SuggestFieldOutput = z.infer<typeof suggestFieldOutputSchema>