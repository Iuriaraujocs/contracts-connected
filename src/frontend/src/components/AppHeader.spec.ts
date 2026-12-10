import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppHeader from './AppHeader.vue'

describe('AppHeader', () => {
  it('shows gemini, groq, and demo with demo selected by default', () => {
    const wrapper = mount(AppHeader, {
      props: { provider: 'demo' },
    })

    const options = wrapper
      .find('select')
      .findAll('option')
      .map((node) => node.attributes('value'))

    expect(options).toEqual(['gemini', 'groq', 'demo'])
    expect((wrapper.find('select').element as HTMLSelectElement).value).toBe(
      'demo',
    )
  })
})
