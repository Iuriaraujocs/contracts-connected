import type { PublishedCatalog } from './load.js'

let publishedCatalog: PublishedCatalog | null = null

export function setPublishedCatalog(catalog: PublishedCatalog): void {
  publishedCatalog = catalog
}

export function getPublishedCatalog(): PublishedCatalog {
  if (!publishedCatalog) {
    throw new Error('AI catalog is not loaded. Call initAi() during bootstrap.')
  }
  return publishedCatalog
}
