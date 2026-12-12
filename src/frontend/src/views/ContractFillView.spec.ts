import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  clearGeneration,
  startFromTemplate,
} from '../generation/useGenerationSession.js'
import ContractFillView from './ContractFillView.vue'

const routes = [
  {
    path: '/contracts/new/fill',
    name: 'contracts-new-fill',
    component: ContractFillView,
  },
  {
    path: '/contracts/new/review',
    name: 'contracts-new-review',
    component: { template: '<div />' },
  },
]

describe('ContractFillView', () => {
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
          name: 'scope_amount',
          description: 'Contract amount',
          snippet: '$412,750.00',
          sourceValue: '$412,750.00',
          definitionSource: 'accepted_suggestion',
          wide: true,
          long: false,
        },
        {
          name: 'scope_amount_in_words',
          description: 'Words',
          snippet: 'four hundred',
          sourceValue: 'four hundred',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
        {
          name: 'selling_company_name',
          description: 'Subcontractor',
          snippet: 'Palmetto Drywall & Framing Co.',
          sourceValue: 'Palmetto Drywall & Framing Co.',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
  })

  it('opens inputs empty even when sourceValue is present', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new/fill')
    const wrapper = mount(ContractFillView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    const subName = wrapper.find('#field-selling_company_name')
    expect(subName.exists()).toBe(true)
    expect((subName.element as HTMLInputElement).value).toBe('')
    expect(wrapper.text()).not.toContain('Palmetto Drywall & Framing Co.')
  })

  it('does not render editable field for amount in words', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new/fill')
    const wrapper = mount(ContractFillView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('Contract amount')
    expect(wrapper.find('#field-scope_amount_in_words').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('four hundred')
  })

  it('shows amount in words hint when typing money', async () => {
    vi.useFakeTimers()
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new/fill')
    const wrapper = mount(ContractFillView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    await wrapper.find('#field-scope_amount').setValue('$638,000.00')
    vi.advanceTimersByTime(160)
    await flushPromises()
    expect(wrapper.text()).toContain('Written out as:')
    vi.useRealTimers()
  })
})
