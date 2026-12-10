import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import * as templatesApi from '../api/templates.js'
import ContractsChooseView from './ContractsChooseView.vue'

const routes = [
  { path: '/contracts/new', name: 'contracts-new', component: ContractsChooseView },
]

describe('ContractsChooseView', () => {
  it('shows empty state when list is empty', async () => {
    vi.spyOn(templatesApi, 'listTemplates').mockResolvedValue({ templates: [] })
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new')
    const wrapper = mount(ContractsChooseView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('No template yet.')
  })

  it('renders cards for templates', async () => {
    vi.spyOn(templatesApi, 'listTemplates').mockResolvedValue({
      templates: [
        {
          id: '1',
          title: 'Alpha',
          category: 'Schools',
          confirmedAt: '',
          mergeFieldCount: 2,
        },
      ],
    })
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/contracts/new')
    const wrapper = mount(ContractsChooseView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    expect(wrapper.text()).toContain('Alpha')
    expect(wrapper.text()).toContain('2 blanks to fill')
  })
})