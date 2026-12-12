import type { Request, Response, NextFunction } from 'express'
import type { TemplateService } from '../services/template.service.js'
import { parseConfirmMultipartFields } from '../schemas/confirm-multipart.js'
import {
  FileUnreadableError,
  ValidationError,
} from '../../../shared/errors.js'

type MulterFileRequest = Request & {
  file?: Express.Multer.File
}

export class TemplatesController {
  constructor(private readonly templates: TemplateService) {}

  confirm = (req: Request, res: Response, next: NextFunction) => {
    try {
      const fileReq = req as MulterFileRequest
      if (!fileReq.file?.buffer) {
        throw new FileUnreadableError('An uploaded file is required.')
      }
      const parsed = parseConfirmMultipartFields({
        title: fileReq.body?.title,
        category: fileReq.body?.category,
        mergeFieldsJson: fileReq.body?.mergeFields,
      })
      if (!parsed.ok) {
        throw new ValidationError(parsed.body.error.message)
      }
      const body = this.templates.confirm(parsed.data, fileReq.file.buffer)
      res.status(201).type('application/json; charset=utf-8').json(body)
    } catch (err) {
      next(err)
    }
  }

  list = (_req: Request, res: Response, next: NextFunction) => {
    try {
      const body = this.templates.list()
      res.status(200).type('application/json; charset=utf-8').json(body)
    } catch (err) {
      next(err)
    }
  }

  detail = (req: Request, res: Response, next: NextFunction) => {
    try {
      const templateId =
        typeof req.params.templateId === 'string' ? req.params.templateId : ''
      const body = this.templates.getDetail(templateId)
      res.status(200).type('application/json; charset=utf-8').json(body)
    } catch (err) {
      next(err)
    }
  }

  docx = (req: Request, res: Response, next: NextFunction) => {
    try {
      const templateId =
        typeof req.params.templateId === 'string' ? req.params.templateId : ''
      const buffer = this.templates.getDocx(templateId)
      res
        .status(200)
        .type(
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        )
        .send(buffer)
    } catch (err) {
      next(err)
    }
  }

  delete = (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id : ''
      this.templates.delete(id)
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  }
}
