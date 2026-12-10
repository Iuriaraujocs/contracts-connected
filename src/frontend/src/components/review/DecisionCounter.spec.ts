import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DecisionCounter from './DecisionCounter.vue'

describe('DecisionCounter', () => {
  it('shows blank counter copy in English', () => {
    const wrapper = mount(DecisionCounter, {
      props: { index: 0, total: 20, decided: false },
    })
    expect(wrapper.text()).toContain('Blank 1 of 20')
    expect(wrapper.text()).toContain('Needs a decision')
  })
})