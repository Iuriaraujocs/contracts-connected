import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { MAX_DOCX_UPLOAD_BYTES } from '../../../modules/documents/constants.js'
import { AnalyzeUploadService } from '../../../modules/documents/services/analyze-upload.service.js'
import {
  FileUnreadableError,
  ProviderUnavailableError,
  ValidationError,
} from '../../../shared/errors.js'
import type { DocxEngine } from '../../../modules/documents/ports/docx-engine.js'
import type { Analysis } from '../../../modules/documents/ports/analysis.js'

const repoRoot = fileURLToPath(new URL('../../../../..', import.meta.url))
const sampleDocx = readFileSync(
  join(repoRoot, 'docs', 'subcontract-gulfstream-mechanical.docx'),
)

function service(docxEngine: DocxEngine, analysis: Analysis): AnalyzeUploadService {
  return new AnalyzeUploadService(docxEngine, analysis)
}

describe('AnalyzeUploadService', () => {
  it('does not call Analysis when the upload exceeds 2 MB', async () => {
    const analyze = vi.fn()
    const docxEngine: DocxEngine = {
      extractPlainText: vi.fn(),
      fillAndExport: vi.fn(),
      ensureReady: vi.fn(),
    }
    const buffer = Buffer.alloc(MAX_DOCX_UPLOAD_BYTES + 1)

    await expect(
      service(docxEngine, { analyze, suggestField: vi.fn() }).analyzeUploaded({
        buffer,
        provider: 'demo',
      }),
    ).rejects.toBeInstanceOf(FileUnreadableError)
    expect(analyze).not.toHaveBeenCalled()
    expect(docxEngine.extractPlainText).not.toHaveBeenCalled()
  })

  it('does not call Analysis when extraction fails', async () => {
    const analyze = vi.fn()
    const docxEngine: DocxEngine = {
      extractPlainText: vi.fn().mockRejectedValue(new Error('fail')),
      fillAndExport: vi.fn(),
      ensureReady: vi.fn(),
    }

    await expect(
      service(docxEngine, { analyze, suggestField: vi.fn() }).analyzeUploaded({
        buffer: Buffer.from('x'),
        provider: 'demo',
      }),
    ).rejects.toBeInstanceOf(FileUnreadableError)
    expect(analyze).not.toHaveBeenCalled()
  })

  it('forwards fileName to Analysis and propagates standIn on success', async () => {
    const analyze = vi.fn().mockResolvedValue({
      suggestions: [
        {
          snippet: 'x',
          name: 'scope_amount',
          description: 'Amount',
          uncertainName: false,
        },
      ],
      standIn: true,
    })
    const docxEngine: DocxEngine = {
      extractPlainText: vi.fn().mockResolvedValue('valid extracted text'),
      fillAndExport: vi.fn(),
      ensureReady: vi.fn(),
    }

    const outcome = await service(docxEngine, {
      analyze,
      suggestField: vi.fn(),
    }).analyzeUploaded({
      buffer: sampleDocx,
      provider: 'demo',
      fileName: 'custom.docx',
    })

    expect(analyze).toHaveBeenCalledWith({
      provider: 'demo',
      extractedText: 'valid extracted text',
      fileName: 'custom.docx',
    })
    expect(outcome.standIn).toBe(true)
  })

  it('propagates ProviderUnavailableError from Analysis', async () => {
    const analyze = vi
      .fn()
      .mockRejectedValue(
        new ProviderUnavailableError(
          'The analysis provider could not produce a valid response.',
        ),
      )
    const docxEngine: DocxEngine = {
      extractPlainText: vi.fn().mockResolvedValue('valid extracted text'),
      fillAndExport: vi.fn(),
      ensureReady: vi.fn(),
    }

    await expect(
      service(docxEngine, { analyze, suggestField: vi.fn() }).analyzeUploaded({
        buffer: sampleDocx,
        provider: 'demo',
      }),
    ).rejects.toBeInstanceOf(ProviderUnavailableError)
  })

  it('propagates ValidationError from Analysis without remapping', async () => {
    const analyze = vi
      .fn()
      .mockRejectedValue(new ValidationError('from analysis'))
    const docxEngine: DocxEngine = {
      extractPlainText: vi.fn().mockResolvedValue('valid extracted text'),
      fillAndExport: vi.fn(),
      ensureReady: vi.fn(),
    }

    await expect(
      service(docxEngine, { analyze, suggestField: vi.fn() }).analyzeUploaded({
        buffer: sampleDocx,
        provider: 'demo',
      }),
    ).rejects.toMatchObject({ message: 'from analysis' })
  })
})