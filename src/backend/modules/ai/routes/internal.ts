import { Router, type Request, type Response } from 'express'
import { analyzeDocument } from '../services/analyze.js'
import { suggestFieldInternal } from '../services/suggest-field.js'
import { getPublishedCatalog } from '../catalog/state.js'

export const internalAiRouter = Router()

internalAiRouter.post('/analyze', async (req: Request, res: Response) => {
  const outcome = await analyzeDocument(req.body, {
    catalog: getPublishedCatalog(),
  })
  if (!outcome.ok) {
    res.status(outcome.status).json(outcome.body)
    return
  }
  res.status(200).json(outcome.body)
})

internalAiRouter.post('/suggest-field', async (req: Request, res: Response) => {
  const outcome = await suggestFieldInternal(req.body, {
    catalog: getPublishedCatalog(),
  })
  if (!outcome.ok) {
    res.status(outcome.status).json(outcome.body)
    return
  }
  res.status(200).json(outcome.body)
})
