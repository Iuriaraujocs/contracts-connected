import { generateText, Output, type LanguageModel } from 'ai'
import { z } from 'zod'
import { buildAnalysisContext } from '../context/builder.js'
import { suggestionSchema } from '../schemas/suggestions.js'
import type { AIProvider, AnalyzeInput, AnalyzeResult } from './types.js'

const llmOutputSchema = z.object({
  suggestions: z.array(suggestionSchema),
})

export function createStructuredLlmProvider(
  resolveModel: () => LanguageModel | null,
): AIProvider {
  return {
    async analyze(input: AnalyzeInput): Promise<AnalyzeResult> {
      const model = resolveModel()
      if (!model) {
        return { ok: false, code: 'provider_unavailable' }
      }

      const context = buildAnalysisContext(input.catalog, input.extractedText)

      try {
        const result = await generateText({
          model,
          maxRetries: 0,
          output: Output.object({ schema: llmOutputSchema }),
          system: context.instruction,
          prompt: JSON.stringify({
            catalog: context.catalog,
            documentText: context.extractedTextMarkedAsData,
          }),
        })

        const parsed = llmOutputSchema.safeParse(result.output)
        if (!parsed.success) {
          return { ok: false, code: 'provider_unavailable' }
        }

        return { ok: true, suggestions: parsed.data.suggestions }
      } catch {
        return { ok: false, code: 'provider_unavailable' }
      }
    },
  }
}
