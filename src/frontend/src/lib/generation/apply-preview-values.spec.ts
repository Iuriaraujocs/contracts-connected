import { describe, expect, it, vi } from 'vitest'
import { applyPreviewValues, type PreviewDocument } from './apply-preview-values.js'

describe('applyPreviewValues', () => {
  it('sets values by tag and skips empty', async () => {
    const setValue = vi.fn().mockResolvedValue(undefined)
    const selectByTag = vi.fn().mockResolvedValue({
      items: [{ target: 't1' }],
    })
    const doc: PreviewDocument = {
      contentControls: {
        selectByTag,
        text: { setValue },
      },
    }

    await applyPreviewValues(
      doc,
      [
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
      { scope_amount: '$10.00' },
    )

    expect(selectByTag).toHaveBeenCalledWith({ tag: 'scope_amount' })
    expect(selectByTag).toHaveBeenCalledWith({ tag: 'scope_amount_in_words' })
    expect(setValue).toHaveBeenCalled()
  })
})