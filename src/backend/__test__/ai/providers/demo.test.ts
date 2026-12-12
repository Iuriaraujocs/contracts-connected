import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'
import { AnalyzeService } from '../../../modules/ai/services/analyze.service.js'
import { ProviderRegistry } from '../../../modules/ai/providers/provider-registry.js'
import {
  demoProvider,
  isKnownDemoFileName,
  KNOWN_DEMO_FILES,
  sampleSuggestions,
} from '../../../modules/ai/providers/demo.js'

describe('DemoProvider file names', () => {
  it.each(KNOWN_DEMO_FILES)('treats %s as a known demo file', (name) => {
    expect(isKnownDemoFileName(name)).toBe(true)
    expect(isKnownDemoFileName(`C:\\Users\\x\\${name}`)).toBe(true)
  })

  it('matches known demo files case-insensitively', () => {
    expect(isKnownDemoFileName('PALMETTO.DOCX')).toBe(false)
    expect(isKnownDemoFileName('subcontract-palmetto-drywall.docx')).toBe(true)
    expect(isKnownDemoFileName('SUBCONTRACT-PALMETTO-DRYWALL.DOCX')).toBe(true)
  })

  it('treats unknown names as not known', () => {
    expect(isKnownDemoFileName('my-own-subcontract.docx')).toBe(false)
  })
})

describe('demoProvider.analyze', () => {
  const catalog = loadPublishedCatalog()

  it('returns sample suggestions with standIn for an unknown file name', async () => {
    const outcome = await demoProvider.analyze({
      catalog,
      extractedText: 'No matching patterns here.',
      fileName: 'custom.docx',
    })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(outcome.standIn).toBe(true)
    expect(outcome.suggestions.length).toBeGreaterThanOrEqual(3)
    const names = outcome.suggestions.map((s) => s.name)
    expect(names).toContain('scope_amount')
    expect(names).toContain('scope_contract_number')
    expect(names).toContain('project_name')
  })

  it('returns regex suggestions with standIn false for known files', async () => {
    const text = 'Project Name: Northgate\nSubcontract No. ABC-12\n$50,000.00'
    const outcome = await demoProvider.analyze({
      catalog,
      extractedText: text,
      fileName: 'subcontract-gulfstream-mechanical.docx',
    })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(outcome.standIn).toBe(false)
    expect(outcome.suggestions.length).toBeGreaterThan(0)
  })

  it('uses highlight-friendly snippets for palmetto-style flattened header text', async () => {
    const text =
      'ProjectLakewood Elementary School AdditionProject NumberNB-2026-047Project Location8800 Lakewood Ranch Road' +
      'Subcontract NumberNB-2026-047-SC-005Subcontractor License' +
      'ARTICLE 2. CONTRACT SUM2.1 … ($412,750.00) (the “Contract Sum”)'
    const outcome = await demoProvider.analyze({
      catalog,
      extractedText: text,
      fileName: 'subcontract-palmetto-drywall.docx',
    })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(outcome.standIn).toBe(false)
    const byName = Object.fromEntries(
      outcome.suggestions.map((s) => [s.name, s.snippet]),
    )
    expect(byName.scope_amount).toBe('$412,750.00')
    expect(byName.scope_contract_number).toBe('NB-2026-047-SC-005')
    expect(byName.project_name).toBe('Lakewood Elementary School Addition')
  })

  it('uses standIn sample when file name is missing', async () => {
    const outcome = await demoProvider.analyze({
      catalog,
      extractedText: 'text',
    })
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }
    expect(outcome.standIn).toBe(true)
    expect(outcome.suggestions).toEqual(sampleSuggestions({ catalog, extractedText: 'text' }))
  })
})

describe('AnalyzeService standIn', () => {
  const catalog = loadPublishedCatalog()
  const service = new AnalyzeService(catalog, new ProviderRegistry())

  it('rejects gemini when not configured', async () => {
    await expect(
      service.analyze({
        provider: 'gemini',
        extractedText: 'Contract text',
        fileName: 'unknown.docx',
      }),
    ).rejects.toThrow()
  })

  it('includes standIn false in demo success for known fixture name', async () => {
    const outcome = await service.analyze({
      provider: 'demo',
      extractedText: 'Project: Test\n$1,000.00',
      fileName: 'subcontract-palmetto-drywall.docx',
    })
    expect(outcome.standIn).toBe(false)
  })

  it('includes standIn true for demo with unknown file name', async () => {
    const outcome = await service.analyze({
      provider: 'demo',
      extractedText: 'ignored',
      fileName: 'renamed.docx',
    })
    expect(outcome.standIn).toBe(true)
    expect(outcome.suggestions.length).toBeGreaterThanOrEqual(1)
  })
})