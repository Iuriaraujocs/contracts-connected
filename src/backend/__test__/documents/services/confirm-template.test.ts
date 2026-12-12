import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { closeDb, getDb, resetDbForTests } from '../../../shared/db/connection.js'
import { runMigrations } from '../../../shared/db/migrate.js'
import { parseConfirmMultipartFields } from '../../../modules/documents/schemas/confirm-multipart.js'
import { TemplateRepository } from '../../../modules/documents/repositories/template.repository.js'
import { TemplateService } from '../../../modules/documents/services/template.service.js'
import { TitleTakenError } from '../../../shared/errors.js'

const pkDocx = Buffer.from('PKdocx-bytes')

describe('TemplateService.confirm', () => {
  beforeEach(() => {
    process.env.APP_ENV = 'test'
    process.env.SQLITE_PATH = `/tmp/vitest-confirm-${process.pid}-${Date.now()}.sqlite`
    resetDbForTests()
    runMigrations()
  })

  afterEach(() => {
    closeDb()
    resetDbForTests()
  })

  function service(): TemplateService {
    return new TemplateService(new TemplateRepository(getDb()))
  }

  it('accepts merge fields with only additional_field', () => {
    const parsed = parseConfirmMultipartFields({
      title: 'Alpha',
      category: '',
      mergeFieldsJson: JSON.stringify([
        {
          name: 'scope_amount',
          description: 'Amount',
          snippet: '$1',
          bodyOccurrences: 1,
          headerOccurrences: 0,
          footerOccurrences: 0,
          definitionSource: 'additional_field',
        },
      ]),
    })
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) {
      return
    }
    const outcome = service().confirm(parsed.data, pkDocx)
    expect(outcome.mergeFieldCount).toBe(1)
  })

  it('persists template and merge fields in a transaction', () => {
    const fields = {
      title: 'Northgate subcontract',
      category: 'Schools',
      mergeFields: [
        {
          name: 'scope_amount',
          description: 'Contract amount',
          snippet: '$10,000',
          sourceValue: null,
          bodyOccurrences: 1,
          headerOccurrences: 0,
          footerOccurrences: 0,
          definitionSource: 'accepted_suggestion' as const,
        },
      ],
    }

    const outcome = service().confirm(fields, pkDocx)
    const row = getDb()
      .prepare('SELECT docx_blob FROM template WHERE id = ?')
      .get(outcome.id) as { docx_blob: Buffer }
    expect(row.docx_blob).toBeTruthy()

    const count = getDb()
      .prepare('SELECT COUNT(*) AS c FROM merge_field WHERE template_id = ?')
      .get(outcome.id) as { c: number }
    expect(count.c).toBe(1)
  })

  it('throws TitleTakenError on duplicate titles', () => {
    const fields = {
      title: 'Alpha',
      category: null,
      mergeFields: [
        {
          name: 'scope_amount',
          description: 'Amount',
          snippet: '$1',
          sourceValue: null,
          bodyOccurrences: 1,
          headerOccurrences: 0,
          footerOccurrences: 0,
          definitionSource: 'accepted_suggestion' as const,
        },
      ],
    }

    service().confirm(fields, pkDocx)
    expect(() => service().confirm(fields, Buffer.from('PKtwo'))).toThrow(
      TitleTakenError,
    )
    expect(
      (
        getDb().prepare('SELECT COUNT(*) AS c FROM template').get() as {
          c: number
        }
      ).c,
    ).toBe(1)
  })
})