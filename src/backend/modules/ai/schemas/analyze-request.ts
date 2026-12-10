import { z } from 'zod'

export const analyzeRequestSchema = z.object({
  provider: z.enum(['demo', 'gemini', 'groq']),
  extractedText: z.string().min(1),
  fileName: z.string().optional(),
})

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>
