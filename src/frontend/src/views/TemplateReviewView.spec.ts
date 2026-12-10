import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import TemplateReviewView from './TemplateReviewView.vue'
import {
  getTemplateDraft,
  resetTemplateDraft,
  setFromUpload,
  setSuccess,
} from '../drafts/useTemplateDraft.js'

vi.mock('../composables/useSuperDocView.js', () => ({
  useSuperDocView: () => ({
    host: ref(document.createElement('div')),
    loading: ref(false),
    mountWhenReady: vi.fn(),
    teardown: vi.fn(),
    observeContent: vi.fn(),
    withoutObservingContent: (change: () => void) => change(),
  }),
}))

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/templates/new/review', name: 'templates-review', component: TemplateReviewView },
    { path: '/templates/new/summary', name: 'templates-summary', component: { template: '<ValidationSummary />' } },
  ],
})

describe('TemplateReviewView', () => {
  beforeEach(async () => {
    resetTemplateDraft()
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'alpha',
          name: 'n1',
          description: 'd1',
          uncertainName: false,
        },
        {
          snippet: 'beta',
          name: 'n2',
          description: 'd2',
          uncertainName: false,
        },
      ],
      false,
    )
    await router.push('/templates/new/review')
  })

  afterEach(() => {
    resetTemplateDraft()
  })

  it('shows blank counter and advances on yes/no', async () => {
    const wrapper = mount(TemplateReviewView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('Blank 1 of 2')

    await wrapper.findAll('button').find((btn) => btn.text().includes('Yes, this changes'))?.trigger('click')
    await flushPromises()
    expect(getTemplateDraft()?.reviewIndex).toBe(1)
    expect(wrapper.text()).toContain('Blank 2 of 2')
  })

  it('navigates to summary after last decision', async () => {
    const pushSpy = vi.spyOn(router, 'push')

    const wrapper = mount(TemplateReviewView, {
      global: { plugins: [router] },
    })
    await wrapper.findAll('button').find((btn) => btn.text().includes('Yes, this changes'))?.trigger('click')
    await flushPromises()
    await wrapper.findAll('button').find((btn) => btn.text().includes('No, keep it as written'))?.trigger('click')
    await flushPromises()

    expect(getTemplateDraft()?.phase).toBe('summary')
    expect(pushSpy).toHaveBeenCalledWith({ name: 'templates-summary' })
  })
})