import type { Request, Response, NextFunction } from 'express'
import type { AnalyzeService } from '../services/analyze.service.js'
import type { SuggestFieldService } from '../services/suggest-field.service.js'

export class InternalAiController {
  constructor(
    private readonly analyzeService: AnalyzeService,
    private readonly suggestService: SuggestFieldService,
  ) {}

  analyze = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await this.analyzeService.analyzePayload(req.body)
      res.status(200).json(body)
    } catch (err) {
      next(err)
    }
  }

  suggestField = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = await this.suggestService.suggestInternalPayload(req.body)
      res.status(200).json(body)
    } catch (err) {
      next(err)
    }
  }
}
