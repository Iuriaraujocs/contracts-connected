import { describe, expect, it } from 'vitest'
import { emptyRequiredFields } from './empty-required-fields.js'

const baseFields = [
  {
    name: 'selling_company_name',
    description: 'Subcontractor name',
    snippet: 'Acme',
    sourceValue: null,
    definitionSource: 'accepted_suggestion' as const,
    wide: false,
    long: false,
  },
]

describe('emptyRequiredFields', () => {
  it('lists descriptions for blank fields', () => {
    expect(
      emptyRequiredFields(baseFields, { selling_company_name: '  ' }),
    ).toEqual(['Subcontractor name'])
  })

  it('skips scope_amount_in_words as direct input', () => {
    const fields = [
      ...baseFields,
      {
        name: 'scope_amount_in_words',
        description: 'Words',
        snippet: 'words',
        sourceValue: null,
        definitionSource: 'accepted_suggestion' as const,
        wide: false,
        long: false,
      },
    ]
    expect(
      emptyRequiredFields(fields, {
        selling_company_name: 'Co',
        scope_amount: '',
      }),
    ).toEqual([])
  })
})
