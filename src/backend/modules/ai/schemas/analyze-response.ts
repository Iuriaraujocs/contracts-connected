import { z } from 'zod'
import { suggestionsOutputSchema } from './suggestions.js'

export const analyzeSuccessSchema = suggestionsOutputSchema.extend({
  standIn: z.boolean(),
})

export const analyzeErrorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
})

export type AnalyzeSuccess = z.infer<typeof analyzeSuccessSchema>
export type AnalyzeErrorBody = z.infer<typeof analyzeErrorBodySchema>
