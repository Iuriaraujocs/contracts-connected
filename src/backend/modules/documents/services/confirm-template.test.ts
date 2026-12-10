import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { closeDb, getDb, resetDbForTests } from '../db/connection.js'
import { runMigrations } from '../db/migrate.js'
import { parseConfirmMultipartFields } from '../schemas/confirm-multipart.js'
import { confirmTemplate } from './confirm-template.js'

describe('confirm-template', () => {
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
    const outcome = confirmTemplate(parsed.data, Buffer.from('docx'))
    expect(outcome.ok).toBe(true)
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

    const outcome = confirmTemplate(fields, Buffer.from('docx-bytes'))
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) {
      return
    }

    const row = getDb()
      .prepare('SELECT docx_blob FROM template WHERE id = ?')
      .get(outcome.body.id) as { docx_blob: Buffer }
    expect(row.docx_blob).toBeTruthy()

    const count = getDb()
      .prepare('SELECT COUNT(*) AS c FROM merge_field WHERE template_id = ?')
      .get(outcome.body.id) as { c: number }
    expect(count.c).toBe(1)
  })

  it('returns title_taken on duplicate titles', () => {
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

    expect(confirmTemplate(fields, Buffer.from('one')).ok).toBe(true)
    const dup = confirmTemplate(fields, Buffer.from('two'))
    expect(dup.ok).toBe(false)
    if (dup.ok) {
      return
    }
    expect(dup.body.error.code).toBe('title_taken')
    expect(
      (
        getDb().prepare('SELECT COUNT(*) AS c FROM template').get() as {
          c: number
        }
      ).c,
    ).toBe(1)
  })
})
