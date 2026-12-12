import {
  Router,
  type Request,
  type Response,
  type RequestHandler,
} from 'express'
import multer, { type MulterError } from 'multer'
import { MAX_DOCX_UPLOAD_BYTES } from '../constants.js'
import type { AnalyzeTemplateController } from '../controllers/analyze-template.controller.js'
import type { SuggestFieldController } from '../controllers/suggest-field.controller.js'
import type { TemplatesController } from '../controllers/templates.controller.js'
import { FileUnreadableError } from '../../../shared/errors.js'

function isMulterError(err: unknown): err is MulterError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    err.name === 'MulterError'
  )
}

export type TemplateRouteControllers = {
  analyze: AnalyzeTemplateController
  suggestField: SuggestFieldController
  templates: TemplatesController
}

export function createTemplatesRoutes(
  controllers: TemplateRouteControllers,
): ReturnType<typeof Router> {
  const router = Router()
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_DOCX_UPLOAD_BYTES },
  })

  const registerPost = router.post.bind(router) as (
    path: string,
    ...handlers: RequestHandler[]
  ) => ReturnType<typeof Router>

  registerPost('/analyze', upload.single('file'), controllers.analyze.handle)
  router.post('/suggest-field', controllers.suggestField.handle)
  registerPost('/', upload.single('file'), controllers.templates.confirm)
  router.get('/:templateId/docx', controllers.templates.docx)
  router.get('/:templateId', controllers.templates.detail)
  router.get('/', controllers.templates.list)
  router.delete('/:id', controllers.templates.delete)

  router.use(
    (
      err: unknown,
      _req: Request,
      _res: Response,
      next: (err?: unknown) => void,
    ) => {
      if (isMulterError(err) && err.code === 'LIMIT_FILE_SIZE') {
        next(
          new FileUnreadableError(
            'The uploaded file exceeds the maximum size.',
          ),
        )
        return
      }
      next(err)
    },
  )

  return router
}
