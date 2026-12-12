import type { Request, Response, NextFunction } from 'express'
import type { AnalyzeUploadService } from '../services/analyze-upload.service.js'
import { FileUnreadableError } from '../../../shared/errors.js'

type MulterFileRequest = Request & {
  file?: Express.Multer.File
}

export class AnalyzeTemplateController {
  constructor(private readonly analyzeUpload: AnalyzeUploadService) {}

  handle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const fileReq = req as MulterFileRequest
      if (!fileReq.file?.buffer) {
        throw new FileUnreadableError('An uploaded file is required.')
      }
      const body = await this.analyzeUpload.analyzeUploaded({
        buffer: fileReq.file.buffer,
        provider: fileReq.body?.provider,
        fileName: fileReq.file.originalname,
      })
      res.status(200).type('application/json; charset=utf-8').json(body)
    } catch (err) {
      next(err)
    }
  }
}
