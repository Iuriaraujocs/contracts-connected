import {
  fileUnreadableError,
  notFoundError,
  type DocumentErrorBody,
} from '../errors.js'
import { loadTemplateForGeneration } from './load-template-for-generation.js'

export type GetTemplateDocxOutcome =
  | { ok: true; buffer: Buffer }
  | { ok: false; status: 404 | 422; body: DocumentErrorBody }

export function getTemplateDocx(templateId: string): GetTemplateDocxOutcome {
  const template = loadTemplateForGeneration(templateId)
  if (!template) {
    return { ok: false, status: 404, body: notFoundError() }
  }

  if (!template.docxBlob?.length) {
    return {
      ok: false,
      status: 422,
      body: fileUnreadableError('The template file could not be read.'),
    }
  }

  return { ok: true, buffer: template.docxBlob }
}