import { describe, expect, it } from 'vitest'
import type { GenerationSession } from '../../generation/useGenerationSession.js'
import { buildGeneratePayload } from './build-generate-payload.js'

function session(partial: Partial<GenerationSession>): GenerationSession {
  return {
    templateId: 't1',
    title: 'T',
    mergeFields: [
      {
        name: 'scope_amount',
        description: 'Amount',
        sourceValue: null,
        definitionSource: 'accepted_suggestion',
        wide: true,
        long: false,
      },
      {
        name: 'scope_amount_in_words',
        description: 'Words',
        sourceValue: null,
        definitionSource: 'accepted_suggestion',
        wide: false,
        long: false,
      },
    ],
    values: {},
    initialValues: {},
    visitedReview: false,
    downloaded: false,
    ...partial,
  }
}

describe('buildGeneratePayload', () => {
  it('omits scope_amount_in_words and trims', () => {
    const payload = buildGeneratePayload(
      session({
        values: {
          scope_amount: '  $10.00 ',
          scope_amount_in_words: 'Ten',
          extra_key: 'x',
        },
      }),
    )
    expect(payload.values).toEqual({ scope_amount: '$10.00' })
    expect(payload.values.scope_amount_in_words).toBeUndefined()
    expect(payload.values.extra_key).toBeUndefined()
  })
})