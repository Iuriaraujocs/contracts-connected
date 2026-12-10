import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AnalysisFailed from './AnalysisFailed.vue'

describe('AnalysisFailed', () => {
  it('shows provider message and None category when empty', () => {
    const wrapper = mount(AnalysisFailed, {
      props: {
        title: 'Lakewood concrete',
        category: '',
        fileName: 'sample.docx',
        providerLabel: 'Gemini',
        providerNamedInMessage: true,
      },
    })
    expect(wrapper.text()).toContain("We didn't get a reading back.")
    expect(wrapper.text()).toContain('Gemini didn')
    expect(wrapper.text()).toContain('None')
  })
})