import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const publishedCatalogSchema = z.object({
  fields: z
    .array(
      z.object({
        name: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .min(22)
    .max(24),
})

export type PublishedCatalog = z.infer<typeof publishedCatalogSchema>
export type PublishedField = PublishedCatalog['fields'][number]

const catalogPath = join(
  dirname(fileURLToPath(import.meta.url)),
  'published.json',
)

export function loadPublishedCatalog(): PublishedCatalog {
  const raw = readFileSync(catalogPath, 'utf8')
  const parsed = JSON.parse(raw) as unknown
  return publishedCatalogSchema.parse(parsed)
}
