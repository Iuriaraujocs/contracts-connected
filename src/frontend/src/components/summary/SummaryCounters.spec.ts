import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SummaryCounters from './SummaryCounters.vue'

describe('SummaryCounters', () => {
  it('renders the three counters', () => {
    const wrapper = mount(SummaryCounters, {
      props: { variableCount: 3, fixedCount: 1, additionalCount: 2 },
    })
    expect(wrapper.text()).toContain('Blanks that change')
    expect(wrapper.text()).toContain('3')
    expect(wrapper.text()).toContain('Additional blanks')
  })
})