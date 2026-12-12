import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  clearGeneration,
  setGenerationValue,
  startFromTemplate,
} from '../generation/useGenerationSession.js'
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
    await router.push('/contracts/new/review')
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
    await router.push('/contracts/new/review')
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
})
