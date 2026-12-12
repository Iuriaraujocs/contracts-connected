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

  async function mountWithOneTemplate() {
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
    return wrapper
  }

  function removeButtons(wrapper: Awaited<ReturnType<typeof mountWithOneTemplate>>) {
    return wrapper.findAll('button').filter((button) => button.text() === 'Remove')
  }

  it('opens the remove confirmation without deleting the template', async () => {
    const deleteSpy = vi
      .spyOn(templatesApi, 'deleteTemplate')
      .mockImplementation(async () => {})
    const wrapper = await mountWithOneTemplate()

    await removeButtons(wrapper)[0]!.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Remove this template?')
    expect(wrapper.text()).toContain(
      '"Alpha" will be permanently removed. This cannot be undone.',
    )
    expect(deleteSpy).not.toHaveBeenCalled()
  })

  it('closes the remove confirmation on cancel without deleting', async () => {
    const deleteSpy = vi
      .spyOn(templatesApi, 'deleteTemplate')
      .mockImplementation(async () => {})
    const wrapper = await mountWithOneTemplate()

    await removeButtons(wrapper)[0]!.trigger('click')
    await flushPromises()
    const cancel = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Cancel')!
    await cancel.trigger('click')
    await flushPromises()

    expect(wrapper.text()).not.toContain('Remove this template?')
    expect(wrapper.text()).toContain('Alpha')
    expect(deleteSpy).not.toHaveBeenCalled()
  })

  it('deletes the template only on confirmation and removes it from the list', async () => {
    const deleteSpy = vi
      .spyOn(templatesApi, 'deleteTemplate')
      .mockImplementation(async () => {})
    const wrapper = await mountWithOneTemplate()

    await removeButtons(wrapper)[0]!.trigger('click')
    await flushPromises()
    await removeButtons(wrapper)[1]!.trigger('click')
    await flushPromises()

    expect(deleteSpy).toHaveBeenCalledTimes(1)
    expect(deleteSpy).toHaveBeenCalledWith('1')
    expect(wrapper.text()).not.toContain('Remove this template?')
    expect(wrapper.text()).toContain('Template "Alpha" removed.')
    expect(wrapper.text()).not.toContain('2 blanks to fill')
  })

  it('shows Removing… with spinner while deleting, then the success message', async () => {
    let resolveDelete!: () => void
    const deletePromise = new Promise<void>((resolve) => {
      resolveDelete = resolve
    })
    vi.spyOn(templatesApi, 'deleteTemplate').mockImplementation(
      () => deletePromise,
    )
    const wrapper = await mountWithOneTemplate()

    await removeButtons(wrapper)[0]!.trigger('click')
    await flushPromises()
    const confirm = removeButtons(wrapper)[1]!
    await confirm.trigger('click')
    await flushPromises()

    expect(confirm.text()).toContain('Removing…')
    expect(confirm.attributes('disabled')).toBeDefined()
    expect(confirm.attributes('aria-busy')).toBe('true')
    expect(confirm.find('.file-spin').exists()).toBe(true)
    const cancel = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Cancel')!
    expect(cancel.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).not.toContain('Template "Alpha" removed.')

    resolveDelete()
    await flushPromises()

    expect(wrapper.text()).not.toContain('Remove this template?')
    expect(wrapper.text()).toContain('Template "Alpha" removed.')
    expect(wrapper.text()).not.toContain('2 blanks to fill')
  })
})