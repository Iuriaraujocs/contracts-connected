import type { Analysis, AnalyzeSuccess } from '../ports/analysis.js'
import type { AnalyzeDocumentInput } from '../ports/analysis.js'
import type { AnalyzeService } from '../../ai/services/analyze.service.js'
import type { SuggestFieldService } from '../../ai/services/suggest-field.service.js'

export class AiAnalysisAdapter implements Analysis {
  constructor(
    private readonly analyzeService: AnalyzeService,
    private readonly suggestService: SuggestFieldService,
  ) {}

  analyze(input: AnalyzeDocumentInput): Promise<AnalyzeSuccess> {
    return this.analyzeService.analyze(input)
  }

  suggestField(input: {
    snippet: string
    provider: 'demo' | 'gemini' | 'groq'
  }): Promise<{ name: string; description: string }> {
    return this.suggestService.suggest(input)
  }
}