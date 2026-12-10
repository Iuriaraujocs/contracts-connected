import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import AppHeader from './AppHeader.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', redirect: '/templates/new' },
    { path: '/templates/new', name: 'templates-new', component: { template: '<motion-now/>' } },
  ],
})

describe('AppHeader', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows gemini, groq, and demo with demo selected by default', () => {
    const wrapper = mount(AppHeader, {
      props: { provider: 'demo' },
      global: { plugins: [router] },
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

  it('does not fetch when the provider changes', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(AppHeader, {
      props: { provider: 'demo' },
      global: { plugins: [router] },
    })
    await wrapper.find('select').setValue('groq')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('links the brand to the upload home', () => {
    const wrapper = mount(AppHeader, {
      props: { provider: 'demo' },
      global: { plugins: [router] },
    })
    const link = wrapper.get('a[href]')
    expect(link.text()).toContain('Contracts connected')
    expect(link.attributes('href')).toBe('#/templates/new')
  })
})
