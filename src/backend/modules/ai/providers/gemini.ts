import { google } from '@ai-sdk/google'
import { createStructuredLlmProvider } from './structured-llm.js'

export function readGeminiApiKey(): string | undefined {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  if (!key || key.trim() === '') {
    return undefined
  }
  return key.trim()
}

export function isGeminiConfigured(): boolean {
  return readGeminiApiKey() !== undefined
}

function resolveGeminiModel() {
  const apiKey = readGeminiApiKey()
  if (!apiKey) {
    return null
  }
  const modelId = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite'
  return google(modelId)
}

export const geminiProvider = createStructuredLlmProvider(resolveGeminiModel)
