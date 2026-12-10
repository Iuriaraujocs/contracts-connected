import {
  Router,
  type Request,
  type RequestHandler,
  type Response,
} from 'express'
import multer, { type MulterError } from 'multer'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import { fileUnreadableError } from '../errors.js'
import { parseConfirmMultipartFields } from '../schemas/confirm-multipart.js'
import { confirmTemplate } from '../services/confirm-template.js'
import { deleteTemplate } from '../services/delete-template.js'
import { listTemplates } from '../services/list-templates.js'
import { getTemplateDetail } from '../services/get-template-detail.js'
import { getTemplateDocx } from '../services/get-template-docx.js'
import {
  analyzeUploadedDocx,
  type AnalyzeUploadDeps,
} from '../services/analyze-upload.js'
import { parseGenerateBody } from '../schemas/generate-body.js'
import { parseSuggestFieldBody } from '../schemas/suggest-field-body.js'
import { generateDocxFromTemplate } from '../services/generate-docx.js'
import { suggestSnippet } from '../services/suggest-snippet.js'

export type TemplatesRouterDeps = AnalyzeUploadDeps

type MulterFileRequest = Request & {
  file?: Express.Multer.File
}

type AnalyzeRequest = MulterFileRequest & {
  body: {
    provider?: string
  }
}

type ConfirmRequest = MulterFileRequest & {
  body: {
    title?: string
    category?: string
    mergeFields?: string
  }
}

function isMulterError(err: unknown): err is MulterError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    err.name === 'MulterError'
  )
}

export function createTemplatesRouter(
  deps?: TemplatesRouterDeps,
): ReturnType<typeof Router> {
  const router = Router()
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_DOCX_UPLOAD_BYTES },
  })

  const analyzeHandler: RequestHandler = async (req, res) => {
    const analyzeReq = req as AnalyzeRequest
    if (!analyzeReq.file?.buffer) {
      res
        .status(422)
        .type('application/json; charset=utf-8')
        .json(fileUnreadableError('An uploaded file is required.'))
      return
    }

    const buffer = analyzeReq.file.buffer
    if (buffer.length > MAX_DOCX_UPLOAD_BYTES) {
      res
        .status(422)
        .type('application/json; charset=utf-8')
        .json(
          fileUnreadableError('The uploaded file exceeds the maximum size.'),
        )
      return
    }

    const outcome = await analyzeUploadedDocx(
      {
        buffer,
        provider: analyzeReq.body?.provider,
        fileName: analyzeReq.file?.originalname,
      },
      deps,
    )

    res
      .status(outcome.status)
      .type('application/json; charset=utf-8')
      .json(outcome.ok ? outcome.body : outcome.body)
  }

  const confirmHandler: RequestHandler = (req, res) => {
    const confirmReq = req as ConfirmRequest
    if (!confirmReq.file?.buffer) {
      res
        .status(422)
        .type('application/json; charset=utf-8')
        .json(fileUnreadableError('An uploaded file is required.'))
      return
    }

    const parsed = parseConfirmMultipartFields({
      title: confirmReq.body?.title,
      category: confirmReq.body?.category,
      mergeFieldsJson: confirmReq.body?.mergeFields,
    })

    if (!parsed.ok) {
      res.status(422).type('application/json; charset=utf-8').json(parsed.body)
      return
    }

    const outcome = confirmTemplate(parsed.data, confirmReq.file.buffer)
    if (!outcome.ok) {
      res
        .status(outcome.status)
        .type('application/json; charset=utf-8')
        .json(outcome.body)
      return
    }

    res.status(201).type('application/json; charset=utf-8').json(outcome.body)
  }

  const listHandler: RequestHandler = (_req, res) => {
    const body = listTemplates()
    res.type('application/json; charset=utf-8').status(200).json(body)
  }

  const detailHandler: RequestHandler = (req, res) => {
    const templateId =
      typeof req.params.templateId === 'string' ? req.params.templateId : ''
    const outcome = getTemplateDetail(templateId)
    if (!outcome.ok) {
      res
        .status(outcome.status)
        .type('application/json; charset=utf-8')
        .json(outcome.body)
      return
    }
    res.type('application/json; charset=utf-8').status(200).json(outcome.body)
  }

  const docxHandler: RequestHandler = (req, res) => {
    const templateId =
      typeof req.params.templateId === 'string' ? req.params.templateId : ''
    const outcome = getTemplateDocx(templateId)
    if (!outcome.ok) {
      res
        .status(outcome.status)
        .type('application/json; charset=utf-8')
        .json(outcome.body)
      return
    }
    res
      .status(200)
      .type(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      )
      .send(outcome.buffer)
  }

  const generateHandler: RequestHandler = async (req, res) => {
    const parsed = parseGenerateBody(req.body)
    if (!parsed.ok) {
      res.status(422).type('application/json; charset=utf-8').json(parsed.body)
      return
    }

    const templateId =
      typeof req.params.templateId === 'string' ? req.params.templateId : ''
    const outcome = await generateDocxFromTemplate(templateId, parsed.data)
    if (!outcome.ok) {
      res
        .status(outcome.status)
        .type('application/json; charset=utf-8')
        .json(outcome.body)
      return
    }

    res
      .status(200)
      .type(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      )
      .set('Content-Disposition', `attachment; filename="${outcome.filename}"`)
      .send(outcome.buffer)
  }

  const deleteHandler: RequestHandler = (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : ''
    const outcome = deleteTemplate(id)
    if (!outcome.ok) {
      res
        .status(outcome.status)
        .type('application/json; charset=utf-8')
        .json(outcome.body)
      return
    }

    res.status(204).end()
  }

  const suggestHandler: RequestHandler = async (req, res) => {
    const parsed = parseSuggestFieldBody(req.body)
    if (!parsed.ok) {
      res.status(422).type('application/json; charset=utf-8').json(parsed.body)
      return
    }

    const outcome = await suggestSnippet(parsed.data)
    res
      .status(outcome.status)
      .type('application/json; charset=utf-8')
      .json(outcome.ok ? outcome.body : outcome.body)
  }

  const registerPost = router.post.bind(router) as (
    path: string,
    ...handlers: RequestHandler[]
  ) => ReturnType<typeof Router>

  registerPost('/analyze', upload.single('file'), analyzeHandler)
  registerPost('/suggest-field', suggestHandler)
  registerPost('/', upload.single('file'), confirmHandler)
  router.post('/:templateId/generate', generateHandler)
  router.get('/:templateId/docx', docxHandler)
  router.get('/:templateId', detailHandler)
  router.get('/', listHandler)
  router.delete('/:id', deleteHandler)

  router.use(
    (
      err: unknown,
      _req: Request,
      res: Response,
      next: (err?: unknown) => void,
    ) => {
      if (isMulterError(err) && err.code === 'LIMIT_FILE_SIZE') {
        res
          .status(422)
          .type('application/json; charset=utf-8')
          .json(
            fileUnreadableError('The uploaded file exceeds the maximum size.'),
          )
        return
      }
      next(err)
    },
  )

  return router
}

export const templatesRouter = createTemplatesRouter()
