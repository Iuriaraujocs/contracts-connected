import { demoProvider } from './demo.js'
import type { AIProvider } from './types.js'
import type { AnalyzeRequest } from '../schemas/analyze-request.js'

export function resolveProvider(
  provider: AnalyzeRequest['provider'],
): AIProvider | null {
  if (provider === 'demo') {
    return demoProvider
  }
  return null
}
