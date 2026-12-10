import { describe, expect, it } from 'vitest'
import type { TemplateDraft } from '../../drafts/useTemplateDraft.js'
import { buildMergeFields } from './build-merge-fields.js'

function baseDraft(): TemplateDraft {
  return {
    title: 'T',
    category: '',
    file: new File([], 'a.docx'),
    fileName: 'a.docx',
    phase: 'summary',
    providerUsed: 'demo',
    suggestions: [
      {
        id: 's-0',
        snippet: 'amount',
        name: 'scope_amount',
        description: 'Amount',
        uncertainName: false,
      },
      {
        id: 's-1',
        snippet: 'fixed clause',
        name: 'x',
        description: 'y',
        uncertainName: false,
      },
    ],
    standIn: false,
    reviewIndex: 0,
    decisions: {
      's-0': {
        status: 'variable',
        name: 'scope_amount',
        description: 'Amount',
        decidedAt: 1,
      },
      's-1': {
        status: 'fixed',
        name: 'x',
        description: 'y',
        decidedAt: 2,
      },
    },
    reviewNote: null,
    failureCode: null,
    failureMessage: null,
    extras: [
      {
        id: 'e-0',
        snippet: 'extra',
        name: 'custom',
        description: 'Custom',
      },
    ],
    summaryError: 'none',
  }
}

describe('buildMergeFields', () => {
  it('includes variable decisions and extras only', () => {
    const fields = buildMergeFields(baseDraft(), () => ({
      bodyOccurrences: 1,
      headerOccurrences: 0,
      footerOccurrences: 0,
    }))
    expect(fields).toHaveLength(2)
    expect(fields.map((f) => f.definitionSource).sort()).toEqual([
      'accepted_suggestion',
      'additional_field',
    ])
  })
})