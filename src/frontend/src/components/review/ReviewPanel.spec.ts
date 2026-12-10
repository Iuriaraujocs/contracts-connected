import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ReviewPanel from './ReviewPanel.vue'

const baseSuggestion = {
  id: 's-0' as const,
  snippet: 'scope amount',
  name: 'scope_amount',
  description: 'Payment amount',
  uncertainName: false,
}

describe('ReviewPanel', () => {
  it('renders standIn callout and omits forbidden controls', () => {
    const wrapper = mount(ReviewPanel, {
      props: {
        suggestion: baseSuggestion,
        index: 0,
        total: 3,
        standIn: true,
        reviewNote: null,
        highlightMiss: false,
        uncertainName: '',
        uncertainDescription: '',
        currentDecided: false,
      },
    })

    expect(wrapper.text()).toContain(
      "This is a sample subcontract. The preview didn't open the words in your file.",
    )
    expect(wrapper.text()).not.toContain('Confirm and continue')
    expect(wrapper.text()).not.toContain('Finish review')
  })
})