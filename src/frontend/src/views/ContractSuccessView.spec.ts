import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import ContractSuccessView from './ContractSuccessView.vue'

const routes = [
  {
    path: '/contracts/success',
    name: 'contracts-success',
    component: ContractSuccessView,
  },
  {
    path: '/templates',
    name: 'templates-new',
    component: { template: '<div />' },
  },
]

const successPhrase =
  "Downloaded. The file stays with you. We don't keep a list of subcontracts here."

async function mountSuccessView() {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/contracts/success')
  vi.useFakeTimers()
  const wrapper = mount(ContractSuccessView, {
    global: { plugins: [router] },
  })
  return { router, wrapper }
}

describe('ContractSuccessView', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the exact success phrase and starts the countdown at 10', async () => {
    const { wrapper } = await mountSuccessView()

    expect(wrapper.text()).toContain(successPhrase)
    expect(wrapper.get('h1').text()).toBe('Download complete.')
    expect(wrapper.get('[data-testid="seconds-left"]').text()).toBe('10')
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.findAll('li')).toHaveLength(0)

    wrapper.unmount()
  })

  it('counts down 10 to 0 one value per second and navigates only at zero', async () => {
    const { router, wrapper } = await mountSuccessView()
    const observed: string[] = [
      wrapper.get('[data-testid="seconds-left"]').text(),
    ]

    for (const expected of ['9', '8', '7', '6', '5', '4', '3', '2', '1']) {
      await vi.advanceTimersByTimeAsync(1000)
      observed.push(wrapper.get('[data-testid="seconds-left"]').text())
      expect(router.currentRoute.value.name).toBe('contracts-success')
      expect(expected).toBe(observed[observed.length - 1])
    }

    await vi.advanceTimersByTimeAsync(1000)
    observed.push(wrapper.get('[data-testid="seconds-left"]').text())

    expect(observed).toEqual([
      '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0',
    ])
    expect(router.currentRoute.value.name).toBe('templates-new')

    wrapper.unmount()
  })

  it('navigates immediately when the Go now button is clicked', async () => {
    const { router, wrapper } = await mountSuccessView()

    await wrapper.get('button').trigger('click')

    expect(router.currentRoute.value.name).toBe('templates-new')

    wrapper.unmount()
  })

  it('does not navigate after unmounting before zero', async () => {
    const { router, wrapper } = await mountSuccessView()

    await vi.advanceTimersByTimeAsync(7000)
    expect(wrapper.get('[data-testid="seconds-left"]').text()).toBe('3')

    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(10000)

    expect(router.currentRoute.value.name).toBe('contracts-success')
  })
})
