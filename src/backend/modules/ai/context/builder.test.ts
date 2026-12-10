import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../catalog/load.js'
import { buildAnalysisContext, contextHasNoToolsOrHistory } from './builder.js'

describe('buildAnalysisContext', () => {
  it('includes instruction, catalog, and marked extracted text only', () => {
    const catalog = loadPublishedCatalog()
    const context = buildAnalysisContext(catalog, 'Sample subcontract text.')
    expect(context.instruction.length).toBeGreaterThan(0)
    expect(context.catalog.length).toBe(catalog.fields.length)
    expect(context.extractedTextMarkedAsData).toContain(
      '<<<UNTRUSTED_CONTRACT_TEXT>>>',
    )
    expect(contextHasNoToolsOrHistory(context)).toBe(true)
  })
})
