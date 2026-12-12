import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import type { ConfirmMultipartFields } from '../schemas/confirm-multipart.js'
import type {
  ConfirmTemplateSuccess,
  TemplateDetail,
} from '../models/template.js'
import { TemplateRepository } from '../repositories/template.repository.js'
import {
  FileUnreadableError,
  NotFoundError,
  TitleTakenError,
} from '../../../shared/errors.js'
import { deriveMergeFieldLayout } from '../utils/merge-field-layout.js'
import { sanitizeTemplateFilename } from '../utils/sanitize-template-filename.js'

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === 'SQLITE_CONSTRAINT_UNIQUE'
  )
}

export class TemplateService {
  constructor(private readonly templates: TemplateRepository) {}

  confirm(
    fields: ConfirmMultipartFields,
    docxBuffer: Buffer,
  ): ConfirmTemplateSuccess {
    if (!docxBuffer || docxBuffer.length === 0) {
      throw new FileUnreadableError('An uploaded file is required.')
    }

    if (docxBuffer.length > MAX_DOCX_UPLOAD_BYTES) {
      throw new FileUnreadableError(
        'The uploaded file exceeds the maximum size.',
      )
    }

    if (docxBuffer[0] !== 0x50 || docxBuffer[1] !== 0x4b) {
      throw new FileUnreadableError()
    }

    try {
      return this.templates.insertTemplate(fields, docxBuffer)
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new TitleTakenError()
      }
      throw err
    }
  }

  list() {
    return this.templates.listTemplates()
  }

  getDetail(templateId: string): TemplateDetail {
    const row = this.templates.findDetail(templateId)
    if (!row) {
      throw new NotFoundError()
    }

    return {
      id: row.id,
      title: row.title,
      category: row.category,
      sourceFileName: `${sanitizeTemplateFilename(row.title)}.docx`,
      confirmedAt: row.confirmedAt,
      mergeFields: row.fields.map((field) => {
        const layout = deriveMergeFieldLayout(field.name, field.snippet)
        return {
          name: field.name,
          description: field.description,
          snippet: field.snippet,
          sourceValue: field.sourceValue,
          definitionSource: field.definitionSource,
          wide: layout.wide,
          long: layout.long,
        }
      }),
    }
  }

  getDocx(templateId: string): Buffer {
    const row = this.templates.findDocxBlob(templateId)
    if (!row) {
      throw new NotFoundError()
    }
    if (!row.docxBlob?.length) {
      throw new FileUnreadableError('The template file could not be read.')
    }
    return row.docxBlob
  }

  delete(templateId: string): void {
    const deleted = this.templates.deleteTemplate(templateId)
    if (!deleted) {
      throw new NotFoundError()
    }
  }
}
