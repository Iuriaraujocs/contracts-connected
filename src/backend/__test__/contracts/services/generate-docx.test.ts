import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  closeDb,
  getDb,
  resetDbForTests,
} from '../../../shared/db/connection.js'
import { runMigrations } from '../../../shared/db/migrate.js'
import { TemplateRepository } from '../../../modules/documents/repositories/template.repository.js'
import { GenerateDocxService } from '../../../modules/contracts/services/generate-docx.service.js'
import { NotFoundError, EmptyFieldError } from '../../../shared/errors.js'
import { createFakeDocxEngine } from '../../setup-mocks.js'

describe('GenerateDocxService', () => {
  beforeAll(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-generate-docx-${process.pid}.sqlite`
    resetDbForTests()
    runMigrations()
  })

  afterAll(() => {
    closeDb()
    resetDbForTests()
  })

  function service(): GenerateDocxService {
    return new GenerateDocxService(
      new TemplateRepository(getDb()),
      createFakeDocxEngine(),
    )
  }

  it('throws NotFoundError for unknown templates', async () => {
    await expect(
      service().generate(randomUUID(), { values: { scope_amount: '$1.00' } }),
    ).rejects.toBeInstanceOf(NotFoundError)
  })

  it('throws EmptyFieldError when a required value is missing', async () => {
    const templateId = randomUUID()
    getDb()
      .prepare(
        `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
         VALUES (?, ?, NULL, ?, ?)`,
      )
      .run(templateId, 'Gen', Buffer.from('PKblob'), '2026-01-01T00:00:00.000Z')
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

    await expect(
      service().generate(templateId, { values: {} }),
    ).rejects.toBeInstanceOf(EmptyFieldError)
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
        Buffer.from('PKblob'),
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

    const outcome = await service().generate(templateId, {
      values: { buying_company_name: 'Harborline Builders Inc.' },
    })
    expect(outcome.buffer.subarray(0, 2).toString()).toBe('PK')
    expect(outcome.filename).toBe('Happy_Doc.docx')
  })
})
