import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import {
  closeDb,
  getDb,
  resetDbForTests,
} from '../../../shared/db/connection.js'
import { runMigrations } from '../../../shared/db/migrate.js'
import { TemplateRepository } from '../../../modules/documents/repositories/template.repository.js'
import { TemplateService } from '../../../modules/documents/services/template.service.js'
import { NotFoundError } from '../../../shared/errors.js'

describe('TemplateService.getDetail', () => {
  beforeEach(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-get-template-detail-${process.pid}.sqlite`
    resetDbForTests()
    runMigrations()
  })

  afterAll(() => {
    closeDb()
  })

  function service(): TemplateService {
    return new TemplateService(new TemplateRepository(getDb()))
  }

  it('throws NotFoundError for missing template', () => {
    expect(() => service().getDetail(randomUUID())).toThrow(NotFoundError)
  })

  it('returns merge fields in insertion order', () => {
    const templateId = randomUUID()
    const db = getDb()
    db.prepare(
      `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(
      templateId,
      'Alpha Test',
      'Schools',
      Buffer.from('docx'),
      new Date().toISOString(),
    )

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
    insertField.run(randomUUID(), templateId, 'field_b', 'Field B', 'b', null)

    const detail = service().getDetail(templateId)
    expect(detail.title).toBe('Alpha Test')
    expect(detail.sourceFileName).toBe('Alpha Test.docx')
    expect(detail.mergeFields).toHaveLength(2)
    expect(detail.mergeFields[0]?.name).toBe('field_a')
    expect(detail.mergeFields[0]?.snippet).toBe('a')
    expect(detail.mergeFields[0]?.sourceValue).toBe('Source A')
    expect(detail.mergeFields[1]?.name).toBe('field_b')
    expect(detail.mergeFields[1]?.snippet).toBe('b')
  })
})
