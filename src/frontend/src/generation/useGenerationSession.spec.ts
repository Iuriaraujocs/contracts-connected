import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearGeneration,
  dirtyGeneration,
  getGenerationSession,
  setGenerationValue,
  startFromTemplate,
} from './useGenerationSession.js'

describe('useGenerationSession', () => {
  beforeEach(() => {
    clearGeneration()
  })

  it('initializes empty values even when sourceValue is present', () => {
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'a',
          description: 'A',
          snippet: 'from source',
          sourceValue: 'from source',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    expect(getGenerationSession()?.values.a).toBe('')
    expect(dirtyGeneration()).toBe(false)
  })

  it('detects dirty values and clears to a new empty session', () => {
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'a',
          description: 'A',
          snippet: 'x',
          sourceValue: 'x',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    setGenerationValue('a', 'y')
    expect(dirtyGeneration()).toBe(true)
    clearGeneration()
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'a',
          description: 'A',
          snippet: 'x',
          sourceValue: 'x',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    expect(getGenerationSession()?.values.a).toBe('')
  })

  it('keeps typed values when returning from review in the same session', () => {
    startFromTemplate({
      id: '1',
      title: 'T',
      category: null,
      sourceFileName: 't.docx',
      confirmedAt: '',
      mergeFields: [
        {
          name: 'a',
          description: 'A',
          snippet: 'from source',
          sourceValue: 'from source',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    setGenerationValue('a', 'Bayside Concrete Co.')
    expect(getGenerationSession()?.values.a).toBe('Bayside Concrete Co.')
  })
})
