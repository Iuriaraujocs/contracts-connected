import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { disposeSuperDocRuntime } from './superdoc-runtime.js'
import {
  DocxExtractionError,
  extractDocxPlainText,
} from './extract-docx-text.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const fixtures = [
  'subcontract-gulfstream-mechanical.docx',
  'subcontract-summit-ridge-electric.docx',
  'subcontract-palmetto-drywall.docx',
]

const superdocTimeoutMs = 30_000

describe('extractDocxPlainText', () => {
  afterAll(async () => {
    await disposeSuperDocRuntime()
  })

  it.each(fixtures)(
    'extracts non-empty text from %s',
    async (name) => {
      const buffer = readFileSync(join(repoRoot, 'docs', name))
      const text = await extractDocxPlainText(buffer)
      expect(text.length).toBeGreaterThan(0)
    },
    superdocTimeoutMs,
  )

  it('fails when bytes are not a valid DOCX', async () => {
    await expect(
      extractDocxPlainText(Buffer.from('not-a-zip')),
    ).rejects.toBeInstanceOf(DocxExtractionError)
  })
})
