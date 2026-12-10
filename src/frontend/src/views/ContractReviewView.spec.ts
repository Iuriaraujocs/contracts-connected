import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  clearGeneration,
  startFromTemplate,
} from '../generation/useGenerationSession.js'
import ContractReviewView from './ContractReviewView.vue'

vi.mock('../components/generation/GenerationReviewViewer.vue', () => ({
  default: { template: '<div />' },
}))

vi.mock('../api/templates.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/templates.js')>()
  return {
    ...actual,
    getTemplateDocxBlob: vi.fn().mockResolvedValue(new Blob(['docx'])),
  }
})

const routes = [
  {
    path: '/contracts/new/review',
    name: 'contracts-new-review',
    component: ContractReviewView,
  },
]

describe('ContractReviewView', () => {
  beforeEach(() => {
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
          sourceValue: 'Acme',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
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
          sourceValue: null,
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })

    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new/review')
    const wrapper = mount(ContractReviewView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('still empty')
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
  })
})