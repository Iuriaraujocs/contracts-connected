import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const backendRoot = fileURLToPath(new URL('../..', import.meta.url))
const aiRoot = join(backendRoot, 'modules/ai')

const forbidden = [
  'better-sqlite3',
  'superdoc',
  '../documents',
  'modules/documents',
]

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

describe('ai module boundary', () => {
  it('does not import sqlite, superdoc, or documents', () => {
    const offenders: string[] = []
    for (const file of collectTsFiles(aiRoot)) {
      const source = readFileSync(file, 'utf8')
      for (const needle of forbidden) {
        if (source.includes(needle)) {
          offenders.push(`${file} (${needle})`)
        }
      }
    }
    expect(offenders).toEqual([])
  })
})
