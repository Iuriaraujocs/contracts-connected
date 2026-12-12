import { afterEach, describe, expect, it } from 'vitest'
import {
  addOrUpdateExtra,
  beginReading,
  clearDraftAfterSave,
  getLastSavedTemplate,
  getTemplateDraft,
  goPrevField,
  goReviewAgain,
  goToSuggestion,
  hasTemplateDraft,
  recordDecision,
  resetTemplateDraft,
  setFromUpload,
  setLastSavedTemplate,
  setSuccess,
} from './useTemplateDraft.js'
import { normalizeSnippet } from '../lib/review/normalize-snippet.js'

describe('useTemplateDraft', () => {
  afterEach(() => {
    resetTemplateDraft()
  })

  it('starts empty and reset clears state', () => {
    expect(hasTemplateDraft()).toBe(false)
    setFromUpload({
      title: 'A',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    expect(hasTemplateDraft()).toBe(true)
    resetTemplateDraft()
    expect(hasTemplateDraft()).toBe(false)
  })

  it('moves from holding to reading', () => {
    setFromUpload({
      title: 'Lakewood',
      category: 'Schools',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    beginReading('groq')
    expect(getTemplateDraft()?.phase).toBe('reading')
    expect(getTemplateDraft()?.providerUsed).toBe('groq')
  })

  it('routes empty suggestions to summary phase', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess([], false)
    expect(getTemplateDraft()?.phase).toBe('summary')
  })

  it('assigns stable suggestion ids after analyze', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'a',
          name: 'n1',
          description: 'd1',
          uncertainName: false,
        },
        {
          snippet: 'b',
          name: 'n2',
          description: 'd2',
          uncertainName: true,
        },
      ],
      false,
    )
    const current = getTemplateDraft()
    expect(current?.suggestions.map((item) => item.id)).toEqual(['s-0', 's-1'])
    expect(current?.reviewIndex).toBe(0)
    expect(current?.decisions).toEqual({})
  })

  it('records variable and fixed decisions and advances', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'a',
          name: 'scope_amount',
          description: 'Pay',
          uncertainName: false,
        },
        {
          snippet: 'b',
          name: 'n2',
          description: 'd2',
          uncertainName: false,
        },
      ],
      false,
    )
    expect(recordDecision('variable').ok).toBe(true)
    expect(getTemplateDraft()?.reviewIndex).toBe(1)
    expect(getTemplateDraft()?.decisions['s-0']?.status).toBe('variable')

    expect(recordDecision('fixed').ok).toBe(true)
    expect(getTemplateDraft()?.phase).toBe('summary')
  })

  it('validates uncertain variable and applies P2 defaults on fixed', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'a',
          name: 'suggested',
          description: 'desc',
          uncertainName: true,
        },
      ],
      false,
    )

    const invalid = recordDecision('variable', { name: '', description: '' })
    expect(invalid.ok).toBe(false)
    expect(getTemplateDraft()?.reviewNote).toBeTruthy()
    expect(getTemplateDraft()?.reviewIndex).toBe(0)

    recordDecision('fixed', { name: '', description: '' })
    expect(getTemplateDraft()?.decisions['s-0']).toMatchObject({
      status: 'fixed',
      name: 'suggested',
      description: 'desc',
    })
  })

  it('preserves decisions when navigating blanks', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'a',
          name: 'n1',
          description: 'd1',
          uncertainName: false,
        },
        {
          snippet: 'b',
          name: 'n2',
          description: 'd2',
          uncertainName: false,
        },
      ],
      false,
    )
    recordDecision('variable')
    goPrevField()
    expect(getTemplateDraft()?.reviewIndex).toBe(0)
    goToSuggestion('s-1')
    expect(getTemplateDraft()?.reviewIndex).toBe(1)
    expect(getTemplateDraft()?.decisions['s-0']?.status).toBe('variable')
  })

  it('upserts extras by normalized snippet (P2)', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess([], false)
    addOrUpdateExtra({
      snippet: '  Hello   world ',
      name: 'one',
      description: 'first',
    })
    addOrUpdateExtra({
      snippet: 'Hello   world',
      name: 'two',
      description: 'second',
    })
    const draft = getTemplateDraft()
    expect(draft?.extras).toHaveLength(1)
    expect(draft?.extras[0]?.name).toBe('two')
    expect(normalizeSnippet(draft?.extras[0]?.snippet ?? '')).toBe('Hello world')
  })

  it('keeps lastSavedTemplate after clearing draft on save', () => {
    setLastSavedTemplate({ id: '1', title: 'Saved', category: null })
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    clearDraftAfterSave()
    expect(hasTemplateDraft()).toBe(false)
    expect(getLastSavedTemplate()?.title).toBe('Saved')
  })

  it('returns to the first blank on review again', () => {
    setFromUpload({
      title: 'T',
      category: '',
      file: new File(['x'], 'a.docx'),
      provider: 'demo',
    })
    setSuccess(
      [
        {
          snippet: 'a',
          name: 'n1',
          description: 'd1',
          uncertainName: false,
        },
        {
          snippet: 'b',
          name: 'n2',
          description: 'd2',
          uncertainName: false,
        },
      ],
      false,
    )
    recordDecision('variable')
    recordDecision('fixed')
    expect(getTemplateDraft()?.phase).toBe('summary')

    goReviewAgain()

    expect(getTemplateDraft()?.phase).toBe('review')
    expect(getTemplateDraft()?.reviewIndex).toBe(0)
  })
})