import { randomUUID } from 'node:crypto'
import type Database from 'better-sqlite3'
import type { ConfirmMultipartFields } from '../schemas/confirm-multipart.js'
import type {
  ConfirmTemplateSuccess,
  TemplateForGeneration,
  TemplateListItem,
} from '../models/template.js'

const LIST_LIMIT = 100

export class TemplateRepository {
  constructor(private readonly db: Database.Database) {}

  insertTemplate(
    fields: ConfirmMultipartFields,
    docxBuffer: Buffer,
  ): ConfirmTemplateSuccess {
    const templateId = randomUUID()
    const confirmedAt = new Date().toISOString()

    const insertTemplateStmt = this.db.prepare(
      `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    const insertFieldStmt = this.db.prepare(
      `INSERT INTO merge_field (
        id, template_id, name, description, snippet, source_value,
        body_occurrences, header_occurrences, footer_occurrences, definition_source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )

    const transaction = this.db.transaction(() => {
      insertTemplateStmt.run(
        templateId,
        fields.title,
        fields.category,
        docxBuffer,
        confirmedAt,
      )

      for (const field of fields.mergeFields) {
        insertFieldStmt.run(
          randomUUID(),
          templateId,
          field.name,
          field.description,
          field.snippet,
          field.sourceValue ?? null,
          field.bodyOccurrences,
          field.headerOccurrences,
          field.footerOccurrences,
          field.definitionSource,
        )
      }
    })

    transaction()

    return {
      id: templateId,
      title: fields.title,
      category: fields.category,
      confirmedAt,
      mergeFieldCount: fields.mergeFields.length,
    }
  }

  listTemplates(): { templates: TemplateListItem[] } {
    const rows = this.db
      .prepare(
        `SELECT
          t.id,
          t.title,
          t.category,
          t.confirmed_at AS confirmedAt,
          (
            SELECT COUNT(*) FROM merge_field mf WHERE mf.template_id = t.id
          ) AS mergeFieldCount
        FROM template t
        ORDER BY t.confirmed_at DESC
        LIMIT ?`,
      )
      .all(LIST_LIMIT) as TemplateListItem[]

    return { templates: rows }
  }

  findDetail(templateId: string): {
    id: string
    title: string
    category: string | null
    confirmedAt: string
    fields: Array<{
      name: string
      description: string
      snippet: string
      sourceValue: string | null
      definitionSource: 'accepted_suggestion' | 'additional_field'
    }>
  } | null {
    const template = this.db
      .prepare(
        `SELECT id, title, category, confirmed_at AS confirmedAt
         FROM template WHERE id = ?`,
      )
      .get(templateId) as
      | {
          id: string
          title: string
          category: string | null
          confirmedAt: string
        }
      | undefined

    if (!template) {
      return null
    }

    const fieldRows = this.db
      .prepare(
        `SELECT name, description, snippet, source_value AS sourceValue, definition_source AS definitionSource
         FROM merge_field
         WHERE template_id = ?
         ORDER BY rowid ASC`,
      )
      .all(templateId) as Array<{
      name: string
      description: string
      snippet: string
      sourceValue: string | null
      definitionSource: 'accepted_suggestion' | 'additional_field'
    }>

    return { ...template, fields: fieldRows }
  }

  findDocxBlob(templateId: string): { title: string; docxBlob: Buffer } | null {
    const row = this.db
      .prepare('SELECT title, docx_blob AS docxBlob FROM template WHERE id = ?')
      .get(templateId) as { title: string; docxBlob: Buffer } | undefined

    return row ?? null
  }

  findForGeneration(templateId: string): TemplateForGeneration | null {
    const template = this.db
      .prepare(
        'SELECT id, title, docx_blob AS docxBlob FROM template WHERE id = ?',
      )
      .get(templateId) as
      { id: string; title: string; docxBlob: Buffer } | undefined

    if (!template) {
      return null
    }

    const fields = this.db
      .prepare(
        `SELECT name,
                snippet,
                body_occurrences AS bodyOccurrences,
                header_occurrences AS headerOccurrences,
                footer_occurrences AS footerOccurrences
         FROM merge_field
         WHERE template_id = ?
         ORDER BY name`,
      )
      .all(templateId) as TemplateForGeneration['fields']

    return {
      id: template.id,
      title: template.title,
      docxBlob: template.docxBlob,
      fields,
    }
  }

  deleteTemplate(id: string): boolean {
    const result = this.db.prepare('DELETE FROM template WHERE id = ?').run(id)
    return result.changes > 0
  }
}
