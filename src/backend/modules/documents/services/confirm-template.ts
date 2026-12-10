import { randomUUID } from 'node:crypto'
import type Database from 'better-sqlite3'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import {
  fileUnreadableError,
  titleTakenError,
  type DocumentErrorBody,
} from '../errors.js'
import { getDb } from '../db/connection.js'
import type { ConfirmMultipartFields } from '../schemas/confirm-multipart.js'

export type ConfirmTemplateSuccess = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}

export type ConfirmTemplateOutcome =
  | { ok: true; body: ConfirmTemplateSuccess }
  | { ok: false; status: 422; body: DocumentErrorBody }

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === 'SQLITE_CONSTRAINT_UNIQUE'
  )
}

function insertTemplate(
  database: Database.Database,
  input: ConfirmMultipartFields,
  docxBuffer: Buffer,
): ConfirmTemplateOutcome {
  const templateId = randomUUID()
  const confirmedAt = new Date().toISOString()

  const insertTemplateStmt = database.prepare(
    `INSERT INTO template (id, title, category, docx_blob, confirmed_at)
     VALUES (?, ?, ?, ?, ?)`,
  )
  const insertFieldStmt = database.prepare(
    `INSERT INTO merge_field (
      id, template_id, name, description, snippet, source_value,
      body_occurrences, header_occurrences, footer_occurrences, definition_source
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )

  const transaction = database.transaction(() => {
    insertTemplateStmt.run(
      templateId,
      input.title,
      input.category,
      docxBuffer,
      confirmedAt,
    )

    for (const field of input.mergeFields) {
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

  try {
    transaction()
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return {
        ok: false,
        status: 422,
        body: titleTakenError(),
      }
    }
    throw err
  }

  return {
    ok: true,
    body: {
      id: templateId,
      title: input.title,
      category: input.category,
      confirmedAt,
      mergeFieldCount: input.mergeFields.length,
    },
  }
}

export function confirmTemplate(
  fields: ConfirmMultipartFields,
  docxBuffer: Buffer,
): ConfirmTemplateOutcome {
  if (!docxBuffer || docxBuffer.length === 0) {
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError('An uploaded file is required.'),
    }
  }

  if (docxBuffer.length > MAX_DOCX_UPLOAD_BYTES) {
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError('The uploaded file exceeds the maximum size.'),
    }
  }

  const database = getDb()
  return insertTemplate(database, fields, docxBuffer)
}
