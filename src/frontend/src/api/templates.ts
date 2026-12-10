import type { TemplateDetail } from './templates.types.js'

export type AnalyzeSuggestionsResponse = {
  suggestions: Array<{
    snippet: string
    name: string
    description: string
    uncertainName: boolean
  }>
  standIn: boolean
}

export type TemplateListItem = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}

export type ListTemplatesResponse = {
  templates: TemplateListItem[]
}

export type { MergeFieldDetail, TemplateDetail } from './templates.types.js'

export type AnalyzeApiError = {
  error: {
    code: string
    message: string
  }
}

export async function getTemplateById(id: string): Promise<TemplateDetail> {
  const response = await fetch(`/templates/${id}`)
  const body = (await response.json()) as TemplateDetail | AnalyzeApiError

  if (!response.ok) {
    throw body
  }

  return body as TemplateDetail
}

export async function getTemplateDocxBlob(id: string): Promise<Blob> {
  const response = await fetch(`/templates/${id}/docx`)
  if (!response.ok) {
    const body = (await response.json()) as AnalyzeApiError
    throw body
  }
  return response.blob()
}

export type GenerateTemplateDocxResult =
  | { ok: true; blob: Blob; headers: Headers }
  | { ok: false; status: number; body: AnalyzeApiError }

export async function generateTemplateDocx(
  id: string,
  values: Record<string, string>,
): Promise<GenerateTemplateDocxResult> {
  const response = await fetch(`/templates/${id}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ values }),
  })

  if (!response.ok) {
    const body = (await response.json()) as AnalyzeApiError
    return { ok: false, status: response.status, body }
  }

  return { ok: true, blob: await response.blob(), headers: response.headers }
}

export async function listTemplates(): Promise<ListTemplatesResponse> {
  const response = await fetch('/templates')
  const body = (await response.json()) as
    | ListTemplatesResponse
    | AnalyzeApiError

  if (!response.ok) {
    throw body
  }

  return body as ListTemplatesResponse
}

export type ConfirmTemplateResponse = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}

export type SuggestFieldResponse = {
  name: string
  description: string
}

export type TemplatesApiError = AnalyzeApiError

export async function confirmTemplate(
  file: File,
  fields: {
    title: string
    category?: string
    mergeFields: unknown[]
  },
): Promise<ConfirmTemplateResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('title', fields.title)
  if (fields.category !== undefined && fields.category.trim() !== '') {
    formData.append('category', fields.category)
  }
  formData.append('mergeFields', JSON.stringify(fields.mergeFields))

  const response = await fetch('/templates', {
    method: 'POST',
    body: formData,
  })

  const body = (await response.json()) as
    | ConfirmTemplateResponse
    | AnalyzeApiError

  if (!response.ok) {
    throw body
  }

  return body as ConfirmTemplateResponse
}

export async function deleteTemplate(id: string): Promise<void> {
  const response = await fetch(`/templates/${id}`, { method: 'DELETE' })
  if (response.status === 204) {
    return
  }
  const body = (await response.json()) as AnalyzeApiError
  throw body
}

export async function suggestFieldName(
  snippet: string,
  provider: string,
): Promise<SuggestFieldResponse> {
  const response = await fetch('/templates/suggest-field', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet, provider }),
  })
  const body = (await response.json()) as SuggestFieldResponse | AnalyzeApiError
  if (!response.ok) {
    throw body
  }
  return body as SuggestFieldResponse
}

export async function analyzeTemplate(
  file: File,
  provider: string,
  signal?: AbortSignal,
): Promise<AnalyzeSuggestionsResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('provider', provider)

  const response = await fetch('/templates/analyze', {
    method: 'POST',
    body: formData,
    signal,
  })

  const body = (await response.json()) as
    | AnalyzeSuggestionsResponse
    | AnalyzeApiError

  if (!response.ok) {
    throw body
  }

  return body as AnalyzeSuggestionsResponse
}