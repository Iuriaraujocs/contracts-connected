import { buildAnalysisContext } from '../context/builder.js'
import type { Suggestion } from '../schemas/suggestions.js'
import type { AIProvider, AnalyzeInput, AnalyzeResult } from './types.js'

function findFieldDescription(input: AnalyzeInput, name: string): string {
  const field = input.catalog.fields.find((f) => f.name === name)
  return field?.description ?? name
}

export const demoProvider: AIProvider = {
  async analyze(input: AnalyzeInput): Promise<AnalyzeResult> {
    buildAnalysisContext(input.catalog, input.extractedText)

    const suggestions: Suggestion[] = []
    const text = input.extractedText

    const amountMatch = text.match(/\$[\d,]+(?:\.\d{2})?/)
    if (amountMatch) {
      suggestions.push({
        snippet: amountMatch[0],
        name: 'scope_amount',
        description: findFieldDescription(input, 'scope_amount'),
        uncertainName: false,
      })
    }

    const subcontractNumber = text.match(
      /(?:Subcontract|Agreement)\s*(?:No\.?|Number)\s*[:.]?\s*([A-Z0-9-]+)/i,
    )
    if (subcontractNumber?.[1]) {
      const snippet = subcontractNumber[0].slice(0, 120)
      suggestions.push({
        snippet,
        name: 'scope_contract_number',
        description: findFieldDescription(input, 'scope_contract_number'),
        uncertainName: false,
      })
    }

    const projectLine = text.match(
      /Project\s*(?:Name)?\s*[:.]?\s*([^\n\r]{3,80})/i,
    )
    if (projectLine?.[1]) {
      suggestions.push({
        snippet: projectLine[1].trim().slice(0, 120),
        name: 'project_name',
        description: findFieldDescription(input, 'project_name'),
        uncertainName: true,
      })
    }

    return { ok: true, suggestions }
  },
}
