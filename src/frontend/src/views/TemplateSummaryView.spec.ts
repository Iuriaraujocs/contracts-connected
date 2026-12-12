import { mount, flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { analysisProviderKey } from '../injection-keys.js'
import {
  resetTemplateDraft,
  setFromUpload,
  setSuccess,
} from '../drafts/useTemplateDraft.js'
import TemplateSummaryView from './TemplateSummaryView.vue'

vi.mock('../components/summary/SummaryDocument.vue', () => ({
  default: {
    name: 'SummaryDocument',
    template: '<div data-testid="doc" />',
  },
}))

const routes = [
  {
    path: '/templates/new/summary',
    name: 'templates-summary',
    component: TemplateSummaryView,
  },
  {
    path: '/templates/new/ready',
    name: 'templates-ready',
    component: { template: '<div />' },
  },
]

describe('TemplateSummaryView', () => {
  it('disables save when variable count is zero', async () => {
    resetTemplateDraft()
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess([], false)

    const router = createRouter({
      history: createMemoryHistory(),
      routes,
    })
    await router.push('/templates/new/summary')

    const wrapper = mount(TemplateSummaryView, {
      global: {
        plugins: [router],
        provide: { [analysisProviderKey as symbol]: { value: 'demo' } },
      },
    })
    await flushPromises()
    const save = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Save my template'))
    expect(save?.attributes('disabled')).toBeDefined()
  })
})
