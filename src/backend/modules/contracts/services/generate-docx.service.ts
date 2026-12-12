import type { GenerateBody } from '../schemas/generate-body.js'
import type { DocxEngine } from '../../documents/ports/docx-engine.js'
import { TemplateRepository } from '../../documents/repositories/template.repository.js'
import {
  EmptyFieldError,
  FileUnreadableError,
  NotFoundError,
  ValidationError,
} from '../../../shared/errors.js'
import { applyMergeFieldTags } from '../utils/apply-merge-field-tags.js'
import { buildEffectiveValues } from '../utils/build-effective-values.js'
import { sanitizeTemplateFilename } from '../../documents/utils/sanitize-template-filename.js'

export class GenerateDocxService {
  constructor(
    private readonly templates: TemplateRepository,
    private readonly docxEngine: DocxEngine,
  ) {}

  async generate(
    templateId: string,
    body: GenerateBody,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const template = this.templates.findForGeneration(templateId)
    if (!template) {
      throw new NotFoundError()
    }

    const fieldNames = template.fields.map((field) => field.name)
    const effective = buildEffectiveValues(fieldNames, body.values)
    if (!effective.ok) {
      if (effective.body.error.code === 'empty_field') {
        throw new EmptyFieldError(effective.body.error.message)
      }
      throw new ValidationError(effective.body.error.message)
    }

    try {
      const buffer = await this.docxEngine.fillAndExport(
        template.docxBlob,
        async (doc) => {
          await applyMergeFieldTags(doc, template.fields, effective.values)
        },
      )

      return {
        buffer,
        filename: `${sanitizeTemplateFilename(template.title)}.docx`,
      }
    } catch (err) {
      if (process.env.APP_ENV !== 'test') {
        const detail =
          err instanceof Error && err.cause instanceof Error
            ? err.cause.message
            : err instanceof Error
              ? err.message
              : String(err)
        process.stderr.write(`[contracts] DOCX generation failed: ${detail}\n`)
      }
      throw new FileUnreadableError('The template file could not be processed.')
    }
  }
}
