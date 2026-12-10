import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const backendRoot = fileURLToPath(new URL('../..', import.meta.url))

function collectTsFiles(dir: string): string[] {
  const entries = readdirSync(dir)
  const files: string[] = []
  for (const entry of entries) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      files.push(...collectTsFiles(full))
    } else if (entry.endsWith('.ts') && !entry.endsWith('.test.ts')) {
      files.push(full)
    }
  }
  return files
}

const forbiddenAiSecrets = [
  '@ai-sdk/google',
  '@ai-sdk/groq',
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'GROQ_API_KEY',
]

describe('documents module boundary', () => {
  it('does not reference AI provider SDKs or secret env keys', () => {
    const documentsRoot = fileURLToPath(new URL('.', import.meta.url))
    const offenders: string[] = []
    for (const file of collectTsFiles(documentsRoot)) {
      const source = readFileSync(file, 'utf8')
      for (const needle of forbiddenAiSecrets) {
        if (source.includes(needle)) {
          offenders.push(`${file} (${needle})`)
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('is the only backend module that imports better-sqlite3', () => {
    const modulesRoot = join(backendRoot, 'modules')
    const offenders: string[] = []

    for (const moduleName of readdirSync(modulesRoot)) {
      const moduleDir = join(modulesRoot, moduleName)
      if (!statSync(moduleDir).isDirectory()) {
        continue
      }
      for (const file of collectTsFiles(moduleDir)) {
        const source = readFileSync(file, 'utf8')
        if (source.includes('better-sqlite3')) {
          if (moduleName !== 'documents') {
            offenders.push(file)
          }
        }
      }
    }

    expect(offenders).toEqual([])
  })
})
