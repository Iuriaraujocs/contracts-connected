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
    expect(root.querySelectorAll('.mark[data-suggestion-id="s-0"]')).toHaveLength(2)
    const current = root.querySelector('.mark.is-current')
    expect(current?.tagName).toBe('SPAN')
    expect(current?.getAttribute('role')).toBe('button')
    current?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onGoto).toHaveBeenCalledWith('s-0')
    current?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(onGoto).toHaveBeenCalledTimes(2)
  })

  it('marks a longer snippet even when a shorter one is its prefix', () => {
    const root = document.createElement('article')
    root.innerHTML =
      '<div><span>NB-2026-047</span></div><div><span>NB-2026-047-SC-005</span></div>'

    const result = decorateSnippets(
      root,
      [
        { id: 's-0', snippet: 'NB-2026-047' },
        { id: 's-1', snippet: 'NB-2026-047-SC-005' },
      ],
      {},
      0,
      () => undefined,
    )

    expect(result.highlightMiss.size).toBe(0)
    expect(
      root.querySelector('.mark[data-suggestion-id="s-1"]')?.textContent,
    ).toBe('NB-2026-047-SC-005')
    expect(root.querySelectorAll('.mark[data-suggestion-id="s-0"]')).toHaveLength(1)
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

    expect(root.querySelector('.mark.is-variable')).not.toBeNull()
  })
})