import { z } from 'zod'

export const suggestionSchema = z.object({
  snippet: z.string(),
  name: z.string(),
  description: z.string(),
  uncertainName: z.boolean(),
})

export const suggestionsOutputSchema = z.object({
  suggestions: z.array(suggestionSchema),
})

export type Suggestion = z.infer<typeof suggestionSchema>
export type SuggestionsOutput = z.infer<typeof suggestionsOutputSchema>
