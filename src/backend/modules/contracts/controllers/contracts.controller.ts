import type { Request, Response, NextFunction } from 'express'
import type { GenerateDocxService } from '../services/generate-docx.service.js'
import { parseGenerateBody } from '../schemas/generate-body.js'
import { ValidationError } from '../../../shared/errors.js'

export class ContractsController {
  constructor(private readonly generateDocx: GenerateDocxService) {}

  handle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = parseGenerateBody(req.body)
      if (!parsed.ok) {
        throw new ValidationError(parsed.body.error.message)
      }
      const templateId =
        typeof req.params.templateId === 'string' ? req.params.templateId : ''
      const outcome = await this.generateDocx.generate(templateId, parsed.data)
      res
        .status(200)
        .type(
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        )
        .set(
          'Content-Disposition',
          `attachment; filename="${outcome.filename}"`,
        )
        .send(outcome.buffer)
    } catch (err) {
      next(err)
    }
  }
}
