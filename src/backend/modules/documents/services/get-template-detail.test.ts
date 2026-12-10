import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { closeDb, getDb, resetDbForTests } from '../db/connection.js'
import { runMigrations } from '../db/migrate.js'
import { getTemplateDetail } from './get-template-detail.js'

describe('getTemplateDetail', () => {
  beforeEach(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-get-template-detail-${process.pid}.sqlite`
    resetDbForTests()
    runMigrations()
  })

  afterAll(() => {
    closeDb()
  })

  it('returns 404 for missing template', () => {
    const outcome = getTemplateDetail(randomUUID())
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) {
      expect(outcome.status).toBe(404)
      expect(outcome.body.error.code).toBe('not_found')
    }
  })

  it('returns merge fields in insertion order', () => {
    const templateId = randomUUID()
    const db = getDb()
    db.prepare(
      `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(templateId, 'Alpha Test', 'Schools', Buffer.from('docx'), new Date().toISOString())

    const insertField = db.prepare(
      `INSERT INTO merge_field (
        id, template_id, name, description, snippet, source_value,
        body_occurrences, header_occurrences, footer_occurrences, definition_source
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 0, 0, 'accepted_suggestion')`,
    )
    insertField.run(
      randomUUID(),
      templateId,
      'field_a',
      'Field A',
      'a',
      'Source A',
    )
    insertField.run(
      randomUUID(),
      templateId,
      'field_b',
      'Field B',
      'b',
      null,
    )

    const outcome = getTemplateDetail(templateId)
    expect(outcome.ok).toBe(true)
    if (outcome.ok) {
      expect(outcome.body.title).toBe('Alpha Test')
      expect(outcome.body.sourceFileName).toBe('Alpha Test.docx')
      expect(outcome.body.mergeFields).toHaveLength(2)
      expect(outcome.body.mergeFields[0]?.name).toBe('field_a')
      expect(outcome.body.mergeFields[0]?.sourceValue).toBe('Source A')
      expect(outcome.body.mergeFields[1]?.name).toBe('field_b')
    }
  })
})