import type { Analysis } from '../ports/analysis.js'

export class SuggestSnippetService {
  constructor(private readonly analysis: Analysis) {}

  suggest(input: { snippet: string; provider: 'demo' | 'gemini' | 'groq' }) {
    return this.analysis.suggestField(input)
  }
}