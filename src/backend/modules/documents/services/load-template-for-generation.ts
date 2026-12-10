import { getDb } from '../db/connection.js'

export type TemplateMergeField = {
  name: string
  bodyOccurrences: number
  headerOccurrences: number
  footerOccurrences: number
}

export type TemplateForGeneration = {
  id: string
  title: string
  docxBlob: Buffer
  fields: TemplateMergeField[]
}

export function loadTemplateForGeneration(
  templateId: string,
): TemplateForGeneration | null {
  const database = getDb()
  const template = database
    .prepare(
      'SELECT id, title, docx_blob AS docxBlob FROM template WHERE id = ?',
    )
    .get(templateId) as
    { id: string; title: string; docxBlob: Buffer } | undefined

  if (!template) {
    return null
  }

  const fields = database
    .prepare(
      `SELECT name,
              body_occurrences AS bodyOccurrences,
              header_occurrences AS headerOccurrences,
              footer_occurrences AS footerOccurrences
       FROM merge_field
       WHERE template_id = ?
       ORDER BY name`,
    )
    .all(templateId) as TemplateMergeField[]

  return {
    id: template.id,
    title: template.title,
    docxBlob: template.docxBlob,
    fields,
  }
}
