import { getDb } from '../db/connection.js'

export type TemplateListItem = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}

export type ListTemplatesResult = {
  templates: TemplateListItem[]
}

const LIST_LIMIT = 100

export function listTemplates(): ListTemplatesResult {
  const rows = getDb()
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
