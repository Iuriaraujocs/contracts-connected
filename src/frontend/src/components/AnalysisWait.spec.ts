import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AnalysisWait from './AnalysisWait.vue'

describe('AnalysisWait', () => {
  it('shows the first status phrase', () => {
    const wrapper = mount(AnalysisWait)
    expect(wrapper.get('[role="status"]').text()).toContain(
      'Reading the document…',
    )
  })

  it('exposes finishProgress to reach 100%', async () => {
    const wrapper = mount(AnalysisWait)
    const vm = wrapper.vm as { finishProgress: () => void }
    vm.finishProgress()
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe(
      '100',
    )
  })
})