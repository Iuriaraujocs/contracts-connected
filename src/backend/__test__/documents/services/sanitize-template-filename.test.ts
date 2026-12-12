import { describe, expect, it } from 'vitest'
import { sanitizeTemplateFilename } from '../../../modules/documents/utils/sanitize-template-filename.js'

describe('sanitizeTemplateFilename', () => {
  it('keeps a normal ASCII title', () => {
    expect(sanitizeTemplateFilename('Gulfstream HVAC Subcontract')).toBe(
      'Gulfstream HVAC Subcontract',
    )
  })

  it('replaces path separators and traversal segments', () => {
    expect(sanitizeTemplateFilename('../evil/name')).toBe('evil_name')
    expect(sanitizeTemplateFilename('a/b\\c')).toBe('a_b_c')
  })

  it('falls back when the title is empty after sanitization', () => {
    expect(sanitizeTemplateFilename('   ')).toBe('generated-contract')
    expect(sanitizeTemplateFilename('///')).toBe('generated-contract')
  })
})
