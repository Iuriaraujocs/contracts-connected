// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { decorateGenerationMarks } from './decorate-generation-marks.js'

describe('decorateGenerationMarks', () => {
  it('marks filled values and leaves locked clause text untouched', () => {
    const root = document.createElement('div')
    root.innerHTML =
      '<p>LOCKED_CLAUSE</p><p>Palmetto Drywall</p><header><p>Palmetto Drywall</p></header>'

    decorateGenerationMarks(
      root,
      [
        {
          name: 'selling_company_name',
          description: 'Subcontractor',
          snippet: 'Palmetto Drywall',
          sourceValue: 'Palmetto Drywall',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
      { selling_company_name: 'Bayside Concrete Co.' },
    )

    expect(root.querySelectorAll('.mark.is-variable')).toHaveLength(2)
    expect(root.textContent).toContain('Bayside Concrete Co.')
    expect(root.textContent).toContain('LOCKED_CLAUSE')
    expect(
      root.querySelector('p:first-child')?.querySelector('.mark'),
    ).toBeNull()
  })

  it('shows empty state for required blanks and derives words from money', () => {
    const root = document.createElement('div')
    root.innerHTML =
      '<p>$638,000.00</p><p>six hundred thousand</p><p>Harborline</p>'

    decorateGenerationMarks(
      root,
      [
        {
          name: 'scope_amount',
          description: 'Contract amount',
          snippet: '$638,000.00',
          sourceValue: '$638,000.00',
          definitionSource: 'accepted_suggestion',
          wide: true,
          long: false,
        },
        {
          name: 'scope_amount_in_words',
          description: 'Amount in words',
          snippet: 'six hundred thousand',
          sourceValue: 'six hundred thousand',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
        {
          name: 'selling_company_name',
          description: 'Subcontractor',
          snippet: 'Harborline',
          sourceValue: 'Harborline',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
      { scope_amount: '$638,000.00' },
    )

    const empty = root.querySelector('.mark.is-empty')
    expect(empty?.textContent).toBe('Still to fill in')
    expect(root.textContent).toContain('Six Hundred Thirty-Eight Thousand')
  })

  it('marksOnly wraps values already in the generated document without changing its text', () => {
    const root = document.createElement('div')
    root.innerHTML = '<p>Bayside Concrete Co.</p><p>LOCKED_CLAUSE</p>'

    decorateGenerationMarks(
      root,
      [
        {
          name: 'selling_company_name',
          description: 'Subcontractor',
          snippet: 'Palmetto Drywall',
          sourceValue: 'Palmetto Drywall',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
      { selling_company_name: 'Bayside Concrete Co.' },
      { marksOnly: true },
    )

    const marks = root.querySelectorAll('.mark.is-variable')
    expect(marks).toHaveLength(1)
    expect(marks[0]?.textContent).toBe('Bayside Concrete Co.')
    expect(root.textContent).toContain('LOCKED_CLAUSE')
    expect(
      root.querySelector('p:last-child')?.querySelector('.mark'),
    ).toBeNull()
  })
})
