import type { Request, Response, NextFunction } from 'express'
import type { SuggestSnippetService } from '../services/suggest-snippet.service.js'
import { parseSuggestFieldBody } from '../schemas/suggest-field-body.js'
import { ValidationError } from '../../../shared/errors.js'

export class SuggestFieldController {
  constructor(private readonly suggestSnippet: SuggestSnippetService) {}

  handle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = parseSuggestFieldBody(req.body)
      if (!parsed.ok) {
        throw new ValidationError(parsed.body.error.message)
      }
      const body = await this.suggestSnippet.suggest(parsed.data)
      res.status(200).type('application/json; charset=utf-8').json(body)
    } catch (err) {
      next(err)
    }
  }
}
