import { generateText, Output, type LanguageModel } from 'ai'
import { z } from 'zod'
import { buildAnalysisContext } from '../context/builder.js'
import { buildSuggestFieldContext } from '../context/suggest-field.js'
import { suggestFieldOutputSchema } from '../schemas/suggest-field-output.js'
import { suggestionSchema } from '../schemas/suggestions.js'
import type {
  AIProvider,
  AnalyzeInput,
  AnalyzeResult,
  SuggestFieldInput,
  SuggestFieldProviderResult,
} from './types.js'

const llmOutputSchema = z.object({
  suggestions: z.array(suggestionSchema),
})

function logProviderFailure(operation: string, err: unknown) {
  if (process.env.APP_ENV === 'test') {
    return
  }
  const detail = err instanceof Error ? err.message : String(err)
  process.stderr.write(`[ai] ${operation} provider call failed: ${detail}\n`)
}

export function createStructuredLlmProvider(
  resolveModel: () => LanguageModel | null,
): AIProvider {
  return {
    async suggestField(
      input: SuggestFieldInput,
    ): Promise<SuggestFieldProviderResult> {
      const model = resolveModel()
      if (!model) {
        return { ok: false, code: 'provider_unavailable' }
      }

      const context = buildSuggestFieldContext(input.catalog, input.snippet)

      try {
        const result = await generateText({
          model,
          maxRetries: 0,
          output: Output.object({ schema: suggestFieldOutputSchema }),
          system: context.instruction,
          prompt: JSON.stringify({
            catalog: context.catalog,
            passage: context.snippetMarkedAsData,
          }),
        })

        const parsed = suggestFieldOutputSchema.safeParse(result.output)
        if (!parsed.success) {
          return { ok: false, code: 'provider_unavailable' }
        }

        return {
          ok: true,
          name: parsed.data.name,
          description: parsed.data.description,
        }
      } catch (err) {
        logProviderFailure('suggest-field', err)
        return { ok: false, code: 'provider_unavailable' }
      }
    },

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
      } catch (err) {
        logProviderFailure('analyze', err)
        return { ok: false, code: 'provider_unavailable' }
      }
    },
  }
}
