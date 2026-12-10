import type { GenerateBody } from '../schemas/generate-body.js'
import {
  fileUnreadableError,
  notFoundError,
  type DocumentErrorBody,
} from '../errors.js'
import { applyMergeFieldTags } from './apply-merge-field-tags.js'
import { buildEffectiveValues } from './build-effective-values.js'
import { loadTemplateForGeneration } from './load-template-for-generation.js'
import { sanitizeTemplateFilename } from './sanitize-template-filename.js'
import {
  exportSuperDocDocumentToBuffer,
  withSuperDocDocumentFromBuffer,
} from './superdoc-runtime.js'

export type GenerateDocxOutcome =
  | { ok: true; buffer: Buffer; filename: string }
  | { ok: false; status: 404 | 422; body: DocumentErrorBody }

export async function generateDocxFromTemplate(
  templateId: string,
  body: GenerateBody,
): Promise<GenerateDocxOutcome> {
  const template = loadTemplateForGeneration(templateId)
  if (!template) {
    return { ok: false, status: 404, body: notFoundError() }
  }

  const fieldNames = template.fields.map((field) => field.name)
  const effective = buildEffectiveValues(fieldNames, body.values)
  if (!effective.ok) {
    return { ok: false, status: 422, body: effective.body }
  }

  try {
    const buffer = await withSuperDocDocumentFromBuffer(
      template.docxBlob,
      async (session) => {
        await applyMergeFieldTags(session.doc, effective.values)
        return exportSuperDocDocumentToBuffer(session)
      },
    )

    return {
      ok: true,
      buffer,
      filename: `${sanitizeTemplateFilename(template.title)}.docx`,
    }
  } catch {
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError('The template file could not be processed.'),
    }
  }
}
