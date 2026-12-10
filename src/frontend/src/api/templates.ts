export type AnalyzeSuggestionsResponse = {
  suggestions: Array<{
    snippet: string
    name: string
    description: string
    uncertainName: boolean
  }>
}

export type AnalyzeApiError = {
  error: {
    code: string
    message: string
  }
}

export async function analyzeTemplate(
  file: File,
  provider: string,
): Promise<AnalyzeSuggestionsResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('provider', provider)

  const response = await fetch('/templates/analyze', {
    method: 'POST',
    body: formData,
  })

  const body = (await response.json()) as
    | AnalyzeSuggestionsResponse
    | AnalyzeApiError

  if (!response.ok) {
    throw body
  }

  return body as AnalyzeSuggestionsResponse
}