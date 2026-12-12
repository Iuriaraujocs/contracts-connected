import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  clearGeneration,
  getGenerationSession,
  markDownloaded,
  setGenerationValue,
  startFromTemplate,
} from '../generation/useGenerationSession.js'
import {
  downloadDocxFromSession,
  triggerBrowserDownload,
} from '../lib/generation/download-docx.js'
import ContractReviewView from './ContractReviewView.vue'

vi.mock('../components/generation/GenerationReviewViewer.vue', () => ({
  default: {
    props: ['docxBlob', 'mergeFields', 'values', 'marksOnly'],
    template: '<div :data-marks-only="String(marksOnly)" />',
  },
}))

vi.mock('../api/templates.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/templates.js')>()
  return {
    ...actual,
    getTemplateDocxBlob: vi.fn().mockResolvedValue(new Blob(['docx'])),
  }
})

vi.mock('../lib/generation/download-docx.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../lib/generation/download-docx.js')>()
  return {
    ...actual,
    downloadDocxFromSession: vi.fn().mockResolvedValue({
      ok: true,
      blob: new Blob(['generated-docx']),
      filename: 't.docx',
    }),
    triggerBrowserDownload: vi.fn(),
  }
})

const routes = [
  {
    path: '/contracts/review',
    name: 'contracts-new-review',
    component: ContractReviewView,
  },
  {
    path: '/contracts/success',
    name: 'contracts-success',
    component: { template: '<div />' },
  },
]

describe('ContractReviewView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    clearGeneration()
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'selling_company_name',
          description: 'Subcontractor name',
          snippet: 'Acme',
          sourceValue: 'Acme',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
  })

  it('shows success status without a callout border when every field is filled', async () => {
    setGenerationValue('selling_company_name', 'Bayside Concrete Co.')
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    const banner = wrapper
      .findAll('[role="status"]')
      .find((node) => node.text().includes('Every blank has a value.'))
    expect(banner).toBeTruthy()
    expect(banner!.text()).toContain('Every blank has a value.')
    expect(banner!.classes().join(' ')).not.toContain('border')
    expect(wrapper.get('button').attributes('disabled')).toBeUndefined()
    // Preview mounts the server-generated document (values already applied).
    expect(wrapper.get('[data-marks-only]').attributes('data-marks-only')).toBe(
      'true',
    )
  })

  it('disables download when a required field is empty', async () => {
    clearGeneration()
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'selling_company_name',
          description: 'Subcontractor name',
          snippet: 'Acme',
          sourceValue: null,
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })

    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('still empty')
    expect(wrapper.text()).not.toContain('Every blank has a value.')
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    // With a required field empty, generation is skipped and the preview
    // falls back to the original template document.
    expect(wrapper.get('[data-marks-only]').attributes('data-marks-only')).toBe(
      'false',
    )
  })

  it('triggers the download and then navigates to success when generation succeeds', async () => {
    setGenerationValue('selling_company_name', 'Bayside Concrete Co.')
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const pushSpy = vi.spyOn(router, 'push')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    const button = wrapper
      .findAll('button')
      .find((node) => node.text().includes('Download Word file'))
    expect(button).toBeTruthy()
    await button!.trigger('click')
    await flushPromises()

    const downloadMock = vi.mocked(triggerBrowserDownload)
    expect(downloadMock).toHaveBeenCalledTimes(1)
    expect(downloadMock).toHaveBeenCalledWith(expect.any(Blob), 't.docx')
    expect(pushSpy).toHaveBeenCalledWith({ name: 'contracts-success' })
    const downloadOrder = downloadMock.mock.invocationCallOrder[0]
    const pushOrder = pushSpy.mock.invocationCallOrder[0]
    expect(downloadOrder).toBeDefined()
    expect(pushOrder).toBeDefined()
    expect(downloadOrder!).toBeLessThan(pushOrder!)
    expect(router.currentRoute.value.name).toBe('contracts-success')
    expect(getGenerationSession()?.downloaded).toBe(true)
    // The mounted review must not flash the downloaded callout during
    // navigation (it would shift the layout and jump the scroll).
    expect(wrapper.text()).not.toContain(
      "Downloaded. The file stays with you. We don't keep a list of subcontracts here.",
    )
  })

  it('shows the downloaded callout on a fresh review mount after returning', async () => {
    setGenerationValue('selling_company_name', 'Bayside Concrete Co.')
    markDownloaded()
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()

    expect(wrapper.text()).toContain(
      "Downloaded. The file stays with you. We don't keep a list of subcontracts here.",
    )
  })

  it('stays on review with the current error and does not navigate when generation fails', async () => {
    vi.mocked(downloadDocxFromSession).mockResolvedValueOnce({
      ok: false,
      error: {
        error: { code: 'generation_failed', message: 'Generation failed.' },
      },
      status: 500,
    })
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const pushSpy = vi.spyOn(router, 'push')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    // Mounted with a required field still empty, so the preview did not
    // consume the mocked generation failure. Fill it before clicking.
    setGenerationValue('selling_company_name', 'Bayside Concrete Co.')
    await flushPromises()
    const button = wrapper
      .findAll('button')
      .find((node) => node.text().includes('Download Word file'))
    expect(button).toBeTruthy()
    expect(button!.attributes('disabled')).toBeUndefined()
    await button!.trigger('click')
    await flushPromises()

    expect(triggerBrowserDownload).not.toHaveBeenCalled()
    expect(pushSpy).not.toHaveBeenCalled()
    expect(router.currentRoute.value.name).toBe('contracts-new-review')
    expect(wrapper.text()).toContain('Generation failed.')
    expect(getGenerationSession()?.downloaded).toBe(false)
  })

  it('does not download or navigate when a required field is empty', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/review')
    const pushSpy = vi.spyOn(router, 'push')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    const button = wrapper
      .findAll('button')
      .find((node) => node.text().includes('Download Word file'))
    expect(button).toBeTruthy()
    expect(button!.attributes('disabled')).toBeDefined()
    await button!.trigger('click')
    await flushPromises()

    expect(downloadDocxFromSession).not.toHaveBeenCalled()
    expect(triggerBrowserDownload).not.toHaveBeenCalled()
    expect(pushSpy).not.toHaveBeenCalled()
    expect(router.currentRoute.value.name).toBe('contracts-new-review')
  })
})
