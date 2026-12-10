import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { bootstrapServices } from '../../../app.js'
import { closeDb, getDb, resetDbForTests } from '../db/connection.js'
import { loadTemplateForGeneration } from './load-template-for-generation.js'

describe('loadTemplateForGeneration', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-load-generation-${process.pid}.sqlite`
    resetDbForTests()
    bootstrapServices()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns null for an unknown template id', () => {
    expect(loadTemplateForGeneration(randomUUID())).toBeNull()
  })

  it('loads template metadata and merge fields', () => {
    const templateId = randomUUID()
    const database = getDb()
    database
      .prepare(
        `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
      )
      .run(
        templateId,
        'Load Me',
        Buffer.from('docx-bytes'),
        '2026-01-01T00:00:00.000Z',
      )
    database
      .prepare(
        `INSERT INTO merge_field (
          id, template_id, name, description, snippet, source_value,
          body_occurrences, header_occurrences, footer_occurrences, definition_source
        ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
      )
      .run(
        randomUUID(),
        templateId,
        'scope_amount',
        'Amount',
        '$1',
        2,
        1,
        0,
        'accepted_suggestion',
      )

    const loaded = loadTemplateForGeneration(templateId)
    expect(loaded?.title).toBe('Load Me')
    expect(loaded?.fields).toEqual([
      {
        name: 'scope_amount',
        bodyOccurrences: 2,
        headerOccurrences: 1,
        footerOccurrences: 0,
      },
    ])
  })
})
