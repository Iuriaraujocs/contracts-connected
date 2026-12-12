import { describe, expect, it } from 'vitest'
import { loadPublishedCatalog } from '../../../modules/ai/catalog/load.js'

describe('published catalog', () => {
  it('loads 22–24 merge fields', () => {
    const catalog = loadPublishedCatalog()
    expect(catalog.fields.length).toBeGreaterThanOrEqual(22)
    expect(catalog.fields.length).toBeLessThanOrEqual(24)
  })
})
