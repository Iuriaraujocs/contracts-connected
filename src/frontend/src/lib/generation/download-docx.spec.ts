import { describe, expect, it, vi } from 'vitest'
import * as templatesApi from '../../api/templates.js'
import type { GenerationSession } from '../../generation/useGenerationSession.js'
import { downloadDocxFromSession } from './download-docx.js'

const session: GenerationSession = {
  templateId: 'id-1',
  title: 'Test',
  mergeFields: [
    {
      name: 'selling_company_name',
      description: 'Name',
      sourceValue: 'X',
      definitionSource: 'accepted_suggestion',
      wide: false,
      long: false,
    },
  ],
  values: { selling_company_name: 'Acme' },
  initialValues: { selling_company_name: 'X' },
  visitedReview: true,
  downloaded: false,
}

describe('downloadDocxFromSession', () => {
  it('returns blob on success', async () => {
    const blob = new Blob(['pk'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })
    vi.spyOn(templatesApi, 'generateTemplateDocx').mockResolvedValue({
      ok: true,
      blob,
      headers: new Headers({
        'Content-Disposition': 'attachment; filename="Test.docx"',
      }),
    })

    const result = await downloadDocxFromSession(session)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.filename).toBe('Test.docx')
    }
  })

  it('returns error body on failure', async () => {
    vi.spyOn(templatesApi, 'generateTemplateDocx').mockResolvedValue({
      ok: false,
      status: 422,
      body: { error: { code: 'empty_field', message: 'Missing' } },
    })

    const result = await downloadDocxFromSession(session)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.error.code).toBe('empty_field')
    }
  })
})