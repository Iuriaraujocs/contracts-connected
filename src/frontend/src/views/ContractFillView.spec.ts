import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  clearGeneration,
  startFromTemplate,
} from '../generation/useGenerationSession.js'
import ContractFillView from './ContractFillView.vue'

const routes = [
  { path: '/contracts/new/fill', name: 'contracts-new-fill', component: ContractFillView },
  { path: '/contracts/new/review', name: 'contracts-new-review', component: { template: '<div />' } },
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
          sourceValue: null,
          definitionSource: 'accepted_suggestion',
          wide: true,
          long: false,
        },
        {
          name: 'scope_amount_in_words',
          description: 'Words',
          sourceValue: null,
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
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