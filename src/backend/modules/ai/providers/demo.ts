import { buildAnalysisContext } from '../context/builder.js'
import { buildSuggestFieldContext } from '../context/suggest-field.js'
import type { Suggestion } from '../schemas/suggestions.js'
import type {
  AIProvider,
  AnalyzeInput,
  AnalyzeResult,
  SuggestFieldInput,
  SuggestFieldProviderResult,
} from './types.js'

export const KNOWN_DEMO_FILES = [
  'subcontract-gulfstream-mechanical.docx',
  'subcontract-summit-ridge-electric.docx',
  'subcontract-palmetto-drywall.docx',
] as const

function basenameLower(fileName: string | undefined): string {
  if (!fileName?.trim()) {
    return ''
  }
  const base = fileName.replace(/^.*[/\\]/, '').trim()
  return base.toLowerCase()
}

export function isKnownDemoFileName(fileName: string | undefined): boolean {
  const base = basenameLower(fileName)
  if (!base) {
    return false
  }
  return KNOWN_DEMO_FILES.some((known) => known === base)
}

function findFieldDescription(input: AnalyzeInput, name: string): string {
  const field = input.catalog.fields.find((f) => f.name === name)
  return field?.description ?? name
}

function findFieldDescriptionFromCatalog(
  catalog: SuggestFieldInput['catalog'],
  name: string,
): string {
  const field = catalog.fields.find((f) => f.name === name)
  return field?.description ?? name
}

/** Subcontract ids in the three reference DOCX fixtures (e.g. NB-2026-047-SC-005). */
const SUBCONTRACT_ID_PATTERN = /\b([A-Z]{2}-\d{4}-\d{3}-SC-\d{3})\b/

/** Contract Sum line, not insurance limits elsewhere in the document. */
function extractContractSumAmount(text: string): string | null {
  const sumMatch = text.match(/Contract Sum[^$]*\(\$([\d,]+\.\d{2})\)/i)
  if (sumMatch?.[1]) {
    return `$${sumMatch[1]}`
  }
  return text.match(/\$[\d,]+\.\d{2}/)?.[0] ?? null
}

function extractSubcontractId(text: string): string | null {
  const labeled = text.match(
    /Subcontract Number([A-Z]{2}-\d{4}-\d{3}-SC-\d{3})/i,
  )
  if (labeled?.[1]) {
    return labeled[1]
  }
  return text.match(SUBCONTRACT_ID_PATTERN)?.[1] ?? null
}

/**
 * SuperDoc plain text often glues labels and values (e.g. `ProjectLakewood…Project Number`).
 * Snippets must match visible preview text for review highlights.
 */
function extractProjectName(text: string): string | null {
  const gluedHeader = text.match(/Project([A-Za-z][^]*?)(?=Project Number)/)
  if (gluedHeader?.[1]) {
    const name = gluedHeader[1].trim()
    if (name.length >= 3) {
      return name.slice(0, 120)
    }
  }

  const spaced = text.match(/Project\s*(?:Name)?\s*[:.]?\s*([^\n\r]{3,80})/i)
  return spaced?.[1]?.trim().slice(0, 120) ?? null
}

function extractSuggestionsFromText(
  input: AnalyzeInput,
  text: string,
): Suggestion[] {
  const suggestions: Suggestion[] = []

  const amount = extractContractSumAmount(text)
  if (amount) {
    suggestions.push({
      snippet: amount,
      name: 'scope_amount',
      description: findFieldDescription(input, 'scope_amount'),
      uncertainName: false,
    })
  }

  const subcontractId = extractSubcontractId(text)
  if (subcontractId) {
    suggestions.push({
      snippet: subcontractId,
      name: 'scope_contract_number',
      description: findFieldDescription(input, 'scope_contract_number'),
      uncertainName: false,
    })
  }

  const projectName = extractProjectName(text)
  if (projectName) {
    suggestions.push({
      snippet: projectName,
      name: 'project_name',
      description: findFieldDescription(input, 'project_name'),
      uncertainName: true,
    })
  }

  return suggestions
}

export function sampleSuggestions(input: AnalyzeInput): Suggestion[] {
  const sampleSnippets: Record<string, string> = {
    scope_amount: '$125,000.00',
    scope_contract_number: 'SUB-2024-0142',
    project_name: 'Riverside Elementary Phase 2',
  }
  const names = ['scope_amount', 'scope_contract_number', 'project_name'] as const
  return names.map((name) => ({
    snippet: sampleSnippets[name],
    name,
    description: findFieldDescription(input, name),
    uncertainName: name === 'project_name',
  }))
}

function suggestFromSnippet(input: SuggestFieldInput): SuggestFieldProviderResult {
  buildSuggestFieldContext(input.catalog, input.snippet)
  const text = input.snippet

  if (extractContractSumAmount(text)) {
    const name = 'scope_amount'
    return {
      ok: true,
      name,
      description: findFieldDescriptionFromCatalog(input.catalog, name),
    }
  }

  if (extractSubcontractId(text)) {
    const name = 'scope_contract_number'
    return {
      ok: true,
      name,
      description: findFieldDescriptionFromCatalog(input.catalog, name),
    }
  }

  if (extractProjectName(text)) {
    return {
      ok: true,
      name: 'project_name',
      description: findFieldDescriptionFromCatalog(input.catalog, 'project_name'),
    }
  }

  const fallback = input.catalog.fields[0]
  if (fallback) {
    return {
      ok: true,
      name: fallback.name,
      description: fallback.description,
    }
  }

  return { ok: false, code: 'provider_unavailable' }
}

export const demoProvider: AIProvider = {
  async suggestField(input: SuggestFieldInput): Promise<SuggestFieldProviderResult> {
    return suggestFromSnippet(input)
  },

  async analyze(input: AnalyzeInput): Promise<AnalyzeResult> {
    buildAnalysisContext(input.catalog, input.extractedText)

    if (!isKnownDemoFileName(input.fileName)) {
      return {
        ok: true,
        suggestions: sampleSuggestions(input),
        standIn: true,
      }
    }

    const suggestions = extractSuggestionsFromText(
      input,
      input.extractedText,
    )
    return { ok: true, suggestions, standIn: false }
  },
}