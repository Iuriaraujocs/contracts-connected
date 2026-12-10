import { groq } from '@ai-sdk/groq'
import { createStructuredLlmProvider } from './structured-llm.js'

export function readGroqApiKey(): string | undefined {
  const key = process.env.GROQ_API_KEY
  if (!key || key.trim() === '') {
    return undefined
  }
  return key.trim()
}

export function isGroqConfigured(): boolean {
  return readGroqApiKey() !== undefined
}

function resolveGroqModel() {
  const apiKey = readGroqApiKey()
  if (!apiKey) {
    return null
  }
  const modelId =
    process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile'
  return groq(modelId)
}

export const groqProvider = createStructuredLlmProvider(resolveGroqModel)