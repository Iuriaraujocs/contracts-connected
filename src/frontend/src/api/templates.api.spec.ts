import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyzeTemplate } from './templates.js'

describe('analyzeTemplate', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts multipart form data with file and provider', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ suggestions: [] }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const file = new File(['docx'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })

    await analyzeTemplate(file, 'demo')

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/templates/analyze')
    expect(init.method).toBe('POST')
    expect(init.body).toBeInstanceOf(FormData)
    const form = init.body as FormData
    expect(form.get('provider')).toBe('demo')
    expect(form.get('file')).toBeInstanceOf(File)
  })
})
