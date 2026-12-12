import { demoProvider } from './demo.js'
import { geminiProvider, isGeminiConfigured } from './gemini.js'
import { groqProvider, isGroqConfigured } from './groq.js'
import type { AIProvider } from './types.js'
import type { AnalyzeRequest } from '../schemas/analyze-request.js'

export class ProviderRegistry {
  resolve(provider: AnalyzeRequest['provider']): AIProvider | null {
    switch (provider) {
      case 'demo':
        return demoProvider
      case 'gemini':
        return isGeminiConfigured() ? geminiProvider : null
      case 'groq':
        return isGroqConfigured() ? groqProvider : null
      default:
        return null
    }
  }
}