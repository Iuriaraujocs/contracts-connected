import { describe, expect, it, vi } from 'vitest'
import type { SuperDocDocument } from '@superdoc/sdk'
import {
  applyMergeFieldTags,
  SnippetOccurrenceMismatchError,
} from '../../../modules/contracts/utils/apply-merge-field-tags.js'

const field = {
  name: 'project_name',
  snippet: 'PLACEHOLDER_NAME',
  bodyOccurrences: 1,
  headerOccurrences: 0,
  footerOccurrences: 0,
}

function buildDoc(options: {
  taggedItems?: unknown[]
  matchItems?: Array<{ target: string }>
}) {
  const setValue = vi.fn().mockResolvedValue(undefined)
  const replace = vi.fn().mockResolvedValue(undefined)
  const selectByTag = vi.fn().mockResolvedValue({
    items: options.taggedItems ?? [],
  })
  const match = vi.fn().mockResolvedValue({
    items: options.matchItems ?? [],
  })
  const list = vi.fn().mockResolvedValue({ items: [] })

  const doc = {
    contentControls: {
      selectByTag,
      text: { setValue },
    },
    query: { match },
    headerFooters: { parts: { list } },
    replace,
  } as unknown as SuperDocDocument

  return { doc, setValue, replace, selectByTag, match }
}

describe('applyMergeFieldTags', () => {
  it('uses setValue when a tag is present', async () => {
    const { doc, setValue, match } = buildDoc({
      taggedItems: [{ target: 't1' }],
    })

    await applyMergeFieldTags(
      doc,
      [field],
      new Map([['project_name', 'Bayside Logistics Hub']]),
    )

    expect(setValue).toHaveBeenCalledWith({
      target: 't1',
      value: 'Bayside Logistics Hub',
    })
    expect(match).not.toHaveBeenCalled()
  })

  it('replaces counted snippet matches when no tag exists', async () => {
    const { doc, replace, match } = buildDoc({
      matchItems: [{ target: 'range-1' }],
    })

    await applyMergeFieldTags(
      doc,
      [field],
      new Map([['project_name', 'Bayside Logistics Hub']]),
    )

    expect(match).toHaveBeenCalled()
    expect(replace).toHaveBeenCalledWith({
      target: 'range-1',
      text: 'Bayside Logistics Hub',
    })
  })

  it('throws when the snippet count does not match', async () => {
    const { doc } = buildDoc({
      matchItems: [{ target: 'range-1' }, { target: 'range-2' }],
    })

    await expect(
      applyMergeFieldTags(
        doc,
        [field],
        new Map([['project_name', 'Bayside Logistics Hub']]),
      ),
    ).rejects.toBeInstanceOf(SnippetOccurrenceMismatchError)
  })
})
