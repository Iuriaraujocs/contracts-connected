import { getDb } from '../db/connection.js'
import { notFoundError, type DocumentErrorBody } from '../errors.js'

export type DeleteTemplateOutcome =
  | { ok: true }
  | { ok: false; status: 404; body: DocumentErrorBody }

export function deleteTemplate(id: string): DeleteTemplateOutcome {
  const result = getDb()
    .prepare('DELETE FROM template WHERE id = ?')
    .run(id)

  if (result.changes === 0) {
    return {
      ok: false,
      status: 404,
      body: notFoundError(),
    }
  }

  return { ok: true }
}