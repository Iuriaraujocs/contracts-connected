import { describe, expect, it, vi } from 'vitest'
import { decorateSnippets } from './decorate-snippets.js'

describe('decorateSnippets', () => {
  it('wraps snippet matches and flags highlight miss', () => {
    const root = document.createElement('article')
    root.innerHTML =
      '<div>The scope amount is due and the scope amount repeats.</div><div>Other text</div>'

    const onGoto = vi.fn()
    const result = decorateSnippets(
      root,
      [
        { id: 's-0', snippet: 'scope amount' },
        { id: 's-1', snippet: 'missing phrase' },
      ],
      {},
      0,
      onGoto,
    )

    expect(result.highlightMiss.has('s-1')).toBe(true)
    expect(root.querySelectorAll('button.mark[data-suggestion-id="s-0"]')).toHaveLength(
      2,
    )
    const current = root.querySelector('button.mark.is-current')
    expect(current).not.toBeNull()
    current?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onGoto).toHaveBeenCalledWith('s-0')
  })

  it('applies variable and fixed classes from decisions', () => {
    const root = document.createElement('article')
    root.innerHTML = '<div>Alpha beta gamma</div>'

    decorateSnippets(
      root,
      [{ id: 's-0', snippet: 'beta' }],
      {
        's-0': {
          status: 'variable',
          name: 'n',
          description: 'd',
          decidedAt: 1,
        },
      },
      1,
      () => undefined,
    )

    expect(root.querySelector('button.mark.is-variable')).not.toBeNull()
  })
})