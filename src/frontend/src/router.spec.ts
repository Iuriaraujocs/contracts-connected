import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearLastSavedTemplate,
  resetTemplateDraft,
  setFailed,
  setFromUpload,
  setLastSavedTemplate,
  setSuccess,
} from './drafts/useTemplateDraft.js'
import {
  clearGeneration,
  startFromTemplate,
} from './generation/useGenerationSession.js'
import { router } from './router.js'

describe('router guards', () => {
  beforeEach(async () => {
    resetTemplateDraft()
    clearLastSavedTemplate()
    await router.push('/templates')
  })

  it('redirects analysis without draft to upload', async () => {
    await router.push('/templates/analysis')
    expect(router.currentRoute.value.name).toBe('templates-new')
  })

  it('allows review when draft has suggestions', async () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 's',
          name: 'scope_amount',
          description: 'd',
          uncertainName: false,
        },
      ],
      false,
    )
    await router.push('/templates/review')
    expect(router.currentRoute.value.name).toBe('templates-review')
  })

  it('redirects failed phase away from review', async () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setFailed({
      code: 'provider',
      message: 'fail',
      provider: 'demo',
    })
    await router.push('/templates/review')
    expect(router.currentRoute.value.name).toBe('templates-analysis')
  })

  it('redirects review without draft to upload', async () => {
    await router.push('/templates/review')
    expect(router.currentRoute.value.name).toBe('templates-new')
  })

  it('redirects empty suggestions to summary when phase is summary', async () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess([], false)
    await router.push('/templates/review')
    expect(router.currentRoute.value.name).toBe('templates-summary')
  })

  it('redirects ready without lastSavedTemplate', async () => {
    await router.push('/templates/ready')
    expect(router.currentRoute.value.name).toBe('templates-new')
  })

  it('allows ready when lastSavedTemplate exists', async () => {
    setLastSavedTemplate({ id: 'x', title: 'T', category: null })
    await router.push('/templates/ready')
    expect(router.currentRoute.value.name).toBe('templates-ready')
  })

  it('redirects fill without generation session to choose', async () => {
    clearGeneration()
    await router.push('/contracts/fill')
    expect(router.currentRoute.value.name).toBe('contracts-new')
  })

  it('allows fill when generation session exists', async () => {
    clearGeneration()
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [],
    })
    await router.push('/contracts/fill')
    expect(router.currentRoute.value.name).toBe('contracts-new-fill')
  })

  it('discards draft when navigating to contracts', async () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    await router.push('/contracts')
    expect(router.currentRoute.value.name).toBe('contracts-new')
    await router.push('/templates/analysis')
    expect(router.currentRoute.value.name).toBe('templates-new')
  })

  it('does not call analyze when provider changes on review route', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 's',
          name: 'n',
          description: 'd',
          uncertainName: false,
        },
      ],
      false,
    )
    await router.push('/templates/review')
    fetchSpy.mockClear()
    await router.push({ path: '/templates/review', query: { noop: '1' } })
    expect(fetchSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('/templates/analyze'),
      expect.anything(),
    )
    fetchSpy.mockRestore()
  })

  it('resolves an unknown path to not-found', async () => {
    await router.push('/no-such-page')
    expect(router.currentRoute.value.name).toBe('not-found')
  })

  it('resolves the old /templates/new address to not-found', async () => {
    await router.push('/templates/new')
    expect(router.currentRoute.value.name).toBe('not-found')
  })
})