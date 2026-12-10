import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearGeneration,
  dirtyGeneration,
  getGenerationSession,
  startFromTemplate,
} from './useGenerationSession.js'

describe('useGenerationSession', () => {
  beforeEach(() => {
    clearGeneration()
  })

  it('initializes values from sourceValue', () => {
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
          sourceValue: 'from source',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    expect(getGenerationSession()?.values.a).toBe('from source')
    expect(dirtyGeneration()).toBe(false)
  })

  it('detects dirty values', () => {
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
          sourceValue: 'x',
          definitionSource: 'accepted_suggestion',
          wide: false,
          long: false,
        },
      ],
    })
    const session = getGenerationSession()
    if (!session) {
      throw new Error('session missing')
    }
    session.values.a = 'y'
    expect(dirtyGeneration()).toBe(true)
    clearGeneration()
    expect(getGenerationSession()).toBeNull()
  })
})