import { notFoundError, type DocumentErrorBody } from '../errors.js'
import { getDb } from '../db/connection.js'
import { deriveMergeFieldLayout } from './merge-field-layout.js'
import { sanitizeTemplateFilename } from './sanitize-template-filename.js'

export type MergeFieldDetail = {
  name: string
  description: string
  sourceValue: string | null
  definitionSource: 'accepted_suggestion' | 'additional_field'
  wide: boolean
  long: boolean
}

export type TemplateDetail = {
  id: string
  title: string
  category: string | null
  sourceFileName: string
  confirmedAt: string
  mergeFields: MergeFieldDetail[]
}

export type GetTemplateDetailOutcome =
  | { ok: true; body: TemplateDetail }
  | { ok: false; status: 404; body: DocumentErrorBody }

type MergeFieldRow = {
  name: string
  description: string
  snippet: string
  sourceValue: string | null
  definitionSource: 'accepted_suggestion' | 'additional_field'
}

export function getTemplateDetail(templateId: string): GetTemplateDetailOutcome {
  const database = getDb()
  const template = database
    .prepare(
      `SELECT id, title, category, confirmed_at AS confirmedAt
       FROM template WHERE id = ?`,
    )
    .get(templateId) as
    | { id: string; title: string; category: string | null; confirmedAt: string }
    | undefined

  if (!template) {
    return { ok: false, status: 404, body: notFoundError() }
  }

  const fieldRows = database
    .prepare(
      `SELECT name, description, snippet, source_value AS sourceValue, definition_source AS definitionSource
       FROM merge_field
       WHERE template_id = ?
       ORDER BY rowid ASC`,
    )
    .all(templateId) as MergeFieldRow[]

  const mergeFields: MergeFieldDetail[] = fieldRows.map((row) => {
    const layout = deriveMergeFieldLayout(row.name, row.snippet)
    return {
      name: row.name,
      description: row.description,
      sourceValue: row.sourceValue,
      definitionSource: row.definitionSource,
      wide: layout.wide,
      long: layout.long,
    }
  })

  return {
    ok: true,
    body: {
      id: template.id,
      title: template.title,
      category: template.category,
      sourceFileName: `${sanitizeTemplateFilename(template.title)}.docx`,
      confirmedAt: template.confirmedAt,
      mergeFields,
    },
  }
}