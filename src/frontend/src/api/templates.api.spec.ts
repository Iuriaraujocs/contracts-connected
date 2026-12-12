import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  analyzeTemplate,
  confirmTemplate,
  deleteTemplate,
  generateTemplateDocx,
  getTemplateById,
  listTemplates,
  suggestFieldName,
} from './templates.js'

describe('templates api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts multipart form data with file and provider', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ suggestions: [], standIn: false }),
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

  it('forwards abort signal when provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ suggestions: [], standIn: false }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await analyzeTemplate(new File(['x'], 'a.docx'), 'demo', controller.signal)

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.signal).toBe(controller.signal)
  })

  it('posts confirm template multipart to /templates', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: '1',
        title: 'T',
        category: null,
        confirmedAt: '',
        mergeFieldCount: 1,
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const file = new File(['docx'], 'a.docx')
    await confirmTemplate(file, { title: 'T', mergeFields: [] })
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/templates')
    expect(init.method).toBe('POST')
  })

  it('deletes template via DELETE /templates/:id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 })
    vi.stubGlobal('fetch', fetchMock)
    await deleteTemplate('abc')
    expect(fetchMock).toHaveBeenCalledWith('/templates/abc', { method: 'DELETE' })
  })

  it('suggests field names via POST /templates/suggest-field', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ name: 'scope_amount', description: 'Amount' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    await suggestFieldName(' $1,000 ', 'demo')
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/templates/suggest-field')
    expect(init.method).toBe('POST')
    const body = JSON.parse(String(init.body)) as { snippet: string; provider: string }
    expect(body.provider).toBe('demo')
    expect(body.snippet).toBe(' $1,000 ')
  })

  it('loads templates with GET /templates', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        templates: [{ id: '1', title: 'A', category: null, confirmedAt: '', mergeFieldCount: 0 }],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await listTemplates()
    expect(fetchMock).toHaveBeenCalledWith('/templates')
    expect(data.templates).toHaveLength(1)
  })

  it('loads template detail with GET /templates/:id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: '1',
        title: 'A',
        category: null,
        sourceFileName: 'A.docx',
        confirmedAt: '',
        mergeFields: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await getTemplateById('1')
    expect(fetchMock).toHaveBeenCalledWith('/templates/1')
  })

  it('posts generate without provider header', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['pk']),
      headers: new Headers(),
    })
    vi.stubGlobal('fetch', fetchMock)

    await generateTemplateDocx('1', { scope_amount: '$1' })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/contracts/1')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(JSON.parse(String(init.body))).toEqual({
      values: { scope_amount: '$1' },
    })
  })
})