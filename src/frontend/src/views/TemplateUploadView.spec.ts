import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import { ref } from 'vue'
import TemplateUploadView from './TemplateUploadView.vue'
import FileDropzone from '../components/FileDropzone.vue'
import { analysisProviderKey } from '../injection-keys.js'
import * as templatesApi from '../api/templates.js'
import {
  resetTemplateDraft,
  setFailed,
  setFromUpload,
} from '../drafts/useTemplateDraft.js'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/templates/new',
      name: 'templates-new',
      component: TemplateUploadView,
    },
    {
      path: '/templates/new/analysis',
      name: 'templates-analysis',
      component: { template: '<div>analysis</div>' },
    },
  ],
})

describe('TemplateUploadView', () => {
  beforeEach(async () => {
    vi.useFakeTimers()
    resetTemplateDraft()
    vi.spyOn(templatesApi, 'listTemplates').mockResolvedValue({ templates: [] })
    await router.push('/templates/new')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  function mountView(providerValue = 'demo') {
    const provider = ref(providerValue)
    return mount(TemplateUploadView, {
      global: {
        plugins: [router],
        provide: { [analysisProviderKey]: provider },
      },
    })
  }

  it('blocks read without title', async () => {
    const analyzeSpy = vi.spyOn(templatesApi, 'analyzeTemplate')
    const wrapper = mountView()
    await wrapper.get('button').trigger('click')
    expect(wrapper.text()).toContain('Give this template a title to continue.')
    expect(analyzeSpy).not.toHaveBeenCalled()
  })

  it('shows analyze failure after redirect from analysis', async () => {
    setFromUpload({
      title: 'School job',
      category: 'Schools',
      file: new File(['d'], 'palmetto.docx'),
      provider: 'gemini',
    })
    setFailed({
      code: 'provider_unavailable',
      message:
        'Gemini couldn\'t read your file. Reason: Provider "gemini" is not available. Your title, category, and file are still here.',
      provider: 'gemini',
    })
    const wrapper = mountView('gemini')
    await flushPromises()
    expect(wrapper.text()).toContain('Provider "gemini" is not available.')
    expect(wrapper.get('#template-title').element).toHaveProperty('value', 'School job')
  })

  it('warns on duplicate title but still navigates to analysis', async () => {
    vi.spyOn(templatesApi, 'listTemplates').mockResolvedValue({
      templates: [
        {
          id: '1',
          title: 'Riverside HVAC',
          category: null,
          confirmedAt: '',
          mergeFieldCount: 0,
        },
      ],
    })
    const analyzeSpy = vi.spyOn(templatesApi, 'analyzeTemplate')
    const provider = ref('groq')
    const wrapper = mount(TemplateUploadView, {
      global: {
        plugins: [router],
        provide: { [analysisProviderKey]: provider },
      },
    })

    await flushPromises()
    await wrapper.get('#template-title').setValue('riverside hvac')
    await flushPromises()
    expect(wrapper.text()).toContain('You already have a template with this title')

    const file = new File(['d'], 'sample.docx')
    wrapper.findComponent(FileDropzone).vm.$emit('select', file)
    await vi.advanceTimersByTimeAsync(700)

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(analyzeSpy).not.toHaveBeenCalled()
    expect(router.currentRoute.value.name).toBe('templates-analysis')
  })
})