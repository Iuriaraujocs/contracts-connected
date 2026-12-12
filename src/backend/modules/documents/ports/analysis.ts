export type AnalyzeDocumentInput = {
  provider: 'demo' | 'gemini' | 'groq'
  extractedText: string
  fileName?: string
}

export type AnalyzeSuccess = {
  suggestions: Array<{
    snippet: string
    name: string
    description: string
    uncertainName: boolean
  }>
  standIn: boolean
}

export type Analysis = {
  analyze(input: AnalyzeDocumentInput): Promise<AnalyzeSuccess>
  suggestField(input: {
    snippet: string
    provider: 'demo' | 'gemini' | 'groq'
  }): Promise<{ name: string; description: string }>
}