import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import ModeTabs from './ModeTabs.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/templates/new', name: 'templates-new', component: { template: '<div>upload</div>' } },
    { path: '/contracts/new', name: 'contracts-new', component: { template: '<div>contracts</div>' } },
  ],
})

describe('ModeTabs', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('navigates to subcontract mode when setup is not active', async () => {
    await router.push('/templates/new')
    const push = vi.spyOn(router, 'push')
    const wrapper = mount(ModeTabs, {
      props: { active: 'template' },
      global: { plugins: [router] },
    })
    await wrapper.findAll('button')[1].trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'contracts-new' })
  })

  it('navigates to template mode when subcontract is not active', async () => {
    await router.push('/contracts/new')
    const push = vi.spyOn(router, 'push')
    const wrapper = mount(ModeTabs, {
      props: { active: 'subcontract' },
      global: { plugins: [router] },
    })
    await wrapper.findAll('button')[0].trigger('click')
    await flushPromises()
    expect(push).toHaveBeenCalledWith({ name: 'templates-new' })
  })

  it('does not navigate when the active tab is clicked', async () => {
    await router.push('/templates/new')
    const push = vi.spyOn(router, 'push')
    const wrapper = mount(ModeTabs, {
      props: { active: 'template' },
      global: { plugins: [router] },
    })
    await wrapper.findAll('button')[0].trigger('click')
    expect(push).not.toHaveBeenCalled()
  })
})