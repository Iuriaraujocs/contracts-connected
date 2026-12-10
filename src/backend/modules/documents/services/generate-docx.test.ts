import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { bootstrapServices } from '../../../app.js'
import { closeDb, getDb, resetDbForTests } from '../db/connection.js'
import { generateDocxFromTemplate } from './generate-docx.js'

describe('generateDocxFromTemplate', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-generate-docx-${process.pid}.sqlite`
    resetDbForTests()
    bootstrapServices()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  it('returns not_found for unknown templates', async () => {
    const outcome = await generateDocxFromTemplate(randomUUID(), {
      values: { scope_amount: '$1.00' },
    })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.status).toBe(404)
      expect(outcome.body.error.code).toBe('not_found')
    }
  })

  it('returns empty_field when a required value is missing', async () => {
    const templateId = randomUUID()
    getDb()
      .prepare(
        `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
      )
      .run(templateId, 'Gen', Buffer.from('blob'), '2026-01-01T00:00:00.000Z')
    getDb()
      .prepare(
        `INSERT INTO merge_field (
          id, template_id, name, description, snippet, source_value,
          body_occurrences, header_occurrences, footer_occurrences, definition_source
        ) VALUES (?, ?, ?, ?, ?, NULL, 1, 0, 0, ?)`,
      )
      .run(
        randomUUID(),
        templateId,
        'buying_company_name',
        'GC',
        'Acme',
        'accepted_suggestion',
      )

    const outcome = await generateDocxFromTemplate(templateId, { values: {} })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.body.error.code).toBe('empty_field')
    }
  })

  it('returns a docx buffer on the happy path', async () => {
    const templateId = randomUUID()
    getDb()
      .prepare(
        `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
      )
      .run(
        templateId,
        'Happy/Doc',
        Buffer.from('blob'),
        '2026-01-01T00:00:00.000Z',
      )
    getDb()
      .prepare(
        `INSERT INTO merge_field (
          id, template_id, name, description, snippet, source_value,
          body_occurrences, header_occurrences, footer_occurrences, definition_source
        ) VALUES (?, ?, ?, ?, ?, NULL, 1, 0, 0, ?)`,
      )
      .run(
        randomUUID(),
        templateId,
        'buying_company_name',
        'GC',
        'Acme',
        'accepted_suggestion',
      )

    const outcome = await generateDocxFromTemplate(templateId, {
      values: { buying_company_name: 'Harborline Builders Inc.' },
    })
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.buffer.subarray(0, 2).toString()).toBe('PK')
      expect(outcome.filename).toBe('Happy_Doc.docx')
    }
  })
})
