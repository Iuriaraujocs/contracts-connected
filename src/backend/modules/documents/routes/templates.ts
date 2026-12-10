import {
  Router,
  type Request,
  type RequestHandler,
  type Response,
} from 'express'
import multer, { type MulterError } from 'multer'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import { fileUnreadableError } from '../errors.js'
import {
  analyzeUploadedDocx,
  type AnalyzeUploadDeps,
} from '../services/analyze-upload.js'

export type TemplatesRouterDeps = AnalyzeUploadDeps

type AnalyzeRequest = Request & {
  file?: Express.Multer.File
  body: {
    provider?: string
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
      },
      deps,
    )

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
