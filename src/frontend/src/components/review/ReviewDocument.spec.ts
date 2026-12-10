import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import ReviewDocument from './ReviewDocument.vue'

const decorateSpy = vi.fn(() => ({ highlightMiss: new Set() }))

vi.mock('../../lib/review/decorate-snippets.js', () => ({
  decorateSnippets: (...args: unknown[]) => decorateSpy(...args),
}))

vi.mock('../../composables/useSuperDocView.js', () => ({
  useSuperDocView: () => ({
    host: ref(document.createElement('div')),
    loading: ref(false),
    mountWhenReady: vi.fn().mockResolvedValue(true),
    teardown: vi.fn(),
    observeContent: vi.fn(),
    withoutObservingContent: (change: () => void) => change(),
  }),
}))

describe('ReviewDocument', () => {
  it('schedules decoration after mount', async () => {
    decorateSpy.mockClear()
    mount(ReviewDocument, {
      props: {
        file: new File(['x'], 'a.docx'),
        suggestions: [
          {
            id: 's-0',
            snippet: 'hello',
            name: 'n',
            description: 'd',
            uncertainName: false,
          },
        ],
        decisions: {},
        reviewIndex: 0,
      },
    })
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 120))
    expect(decorateSpy).toHaveBeenCalled()
  })
})