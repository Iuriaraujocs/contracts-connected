import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import { ref } from 'vue'
import TemplateAnalysisView from './TemplateAnalysisView.vue'
import { analysisProviderKey } from '../injection-keys.js'
import * as templatesApi from '../api/templates.js'
import { resetTemplateDraft, setFromUpload } from '../drafts/useTemplateDraft.js'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/templates/new', name: 'templates-new', component: { template: '<motion-upload/>' } },
    {
      path: '/templates/new/analysis',
      name: 'templates-analysis',
      component: TemplateAnalysisView,
    },
    {
      path: '/templates/new/review',
      name: 'templates-review',
      component: { template: '<div>review</div>' },
    },
    {
      path: '/templates/new/summary',
      name: 'templates-summary',
      component: { template: '<div>summary</div>' },
    },
  ],
})

describe('TemplateAnalysisView', () => {
  beforeEach(async () => {
    vi.useFakeTimers()
    resetTemplateDraft()
    setFromUpload({
      title: 'T',
      category: 'C',
      file: new File(['d'], 'sample.docx'),
      provider: 'demo',
    })
    await router.push('/templates/new/analysis')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  function mountView() {
    return mount(TemplateAnalysisView, {
      global: {
        plugins: [router],
        provide: { [analysisProviderKey]: ref('demo') },
      },
    })
  }

  it('navigates to review on success', async () => {
    vi.spyOn(templatesApi, 'analyzeTemplate').mockResolvedValue({
      standIn: false,
      suggestions: [
        {
          snippet: '$1',
          name: 'scope_amount',
          description: 'Amount',
          uncertainName: false,
        },
      ],
    })
    mountView()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(350)
    expect(router.currentRoute.value.name).toBe('templates-review')
  })

  it('returns to upload with provider message when analyze fails', async () => {
    vi.spyOn(templatesApi, 'analyzeTemplate').mockRejectedValue({
      error: {
        code: 'provider_unavailable',
        message: 'Provider "gemini" is not available.',
      },
    })
    mountView()
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('templates-new')
  })
})