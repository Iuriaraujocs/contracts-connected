import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const backendRoot = fileURLToPath(new URL('../..', import.meta.url))

function collectTsFiles(dir: string, ignoreTest = true): string[] {
  const entries = readdirSync(dir)
  const files: string[] = []
  for (const entry of entries) {
    if (entry === '__test__') {
      continue
    }
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      files.push(...collectTsFiles(full, ignoreTest))
    } else if (
      entry.endsWith('.ts') &&
      (!ignoreTest || !entry.endsWith('.test.ts'))
    ) {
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
    const documentsRoot = join(backendRoot, 'modules/documents')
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

  it('keeps template SQL only under repositories/', () => {
    const documentsRoot = join(backendRoot, 'modules/documents')
    const offenders: string[] = []
    const sqlNeedles = ['FROM template', 'FROM merge_field', 'INTO template', 'INTO merge_field']
    for (const file of collectTsFiles(documentsRoot)) {
      const normalized = file.replace(/\\/g, '/')
      if (normalized.includes('/modules/documents/repositories/')) {
        continue
      }
      const source = readFileSync(file, 'utf8')
      if (sqlNeedles.some((needle) => source.includes(needle))) {
        offenders.push(file)
      }
    }
    expect(offenders).toEqual([])
  })
})

describe('sqlite boundary', () => {
  it('imports better-sqlite3 only under shared/db', () => {
    const offenders: string[] = []
    for (const root of [
      join(backendRoot, 'modules'),
      join(backendRoot, 'shared'),
    ]) {
      for (const file of collectTsFiles(root)) {
        const source = readFileSync(file, 'utf8')
        const runtimeImport =
          /import Database from ['"]better-sqlite3['"]/.test(source) ||
          /import \{[^}]*\} from ['"]better-sqlite3['"]/.test(source)
        if (!runtimeImport) {
          continue
        }
        const normalized = file.replace(/\\/g, '/')
        if (!normalized.includes('/shared/db/')) {
          offenders.push(file)
        }
      }
    }
    expect(offenders).toEqual([])
  })
})