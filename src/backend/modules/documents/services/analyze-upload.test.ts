import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import { DocxExtractionError } from './extract-docx-text.js'
import { analyzeUploadedDocx } from './analyze-upload.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const sampleDocx = readFileSync(
  join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
)

describe('analyzeUploadedDocx', () => {
  it('does not call the facade when the upload exceeds 2 MB', async () => {
    const analyze = vi.fn()
    const extractText = vi.fn()
    const buffer = Buffer.alloc(MAX_DOCX_UPLOAD_BYTES + 1)

    const outcome = await analyzeUploadedDocx(
      { buffer, provider: 'demo' },
      { analyze, extractText },
    )

    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('file_unreadable')
    }
    expect(analyze).not.toHaveBeenCalled()
    expect(extractText).not.toHaveBeenCalled()
  })

  it('does not call the facade when extraction fails', async () => {
    const analyze = vi.fn()
    const extractText = vi.fn().mockRejectedValue(new DocxExtractionError())

    const outcome = await analyzeUploadedDocx(
      { buffer: Buffer.from('x'), provider: 'demo' },
      { analyze, extractText },
    )

    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('file_unreadable')
    }
    expect(analyze).not.toHaveBeenCalled()
  })

  it('forwards fileName to the facade and propagates standIn on success', async () => {
    const analyze = vi.fn().mockResolvedValue({
      ok: true,
      body: {
        suggestions: [
          {
            snippet: 'x',
            name: 'scope_amount',
            description: 'Amount',
            uncertainName: false,
          },
        ],
        standIn: true,
      },
    })
    const extractText = vi.fn().mockResolvedValue('valid extracted text')

    const outcome = await analyzeUploadedDocx(
      {
        buffer: sampleDocx,
        provider: 'demo',
        fileName: 'custom.docx',
      },
      { analyze, extractText },
    )

    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(analyze).toHaveBeenCalledWith({
      provider: 'demo',
      extractedText: 'valid extracted text',
      fileName: 'custom.docx',
    })
    expect(outcome.body.standIn).toBe(true)
  })

  it('maps facade failure to provider_unavailable', async () => {
    const analyze = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'The analysis provider could not produce a valid response.',
        },
      },
    })
    const extractText = vi.fn().mockResolvedValue('valid extracted text')

    const outcome = await analyzeUploadedDocx(
      { buffer: sampleDocx, provider: 'demo' },
      { analyze, extractText },
    )

    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('provider_unavailable')
    }
  })

  it('returns provider_unavailable for gemini before facade when provider is valid enum', async () => {
    const analyze = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      body: {
        error: {
          code: 'provider_unavailable',
          message: 'Provider "gemini" is not available.',
        },
      },
    })
    const extractText = vi.fn().mockResolvedValue('valid extracted text')

    const outcome = await analyzeUploadedDocx(
      { buffer: sampleDocx, provider: 'gemini' },
      { analyze, extractText },
    )

    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('provider_unavailable')
    }
  })
})
