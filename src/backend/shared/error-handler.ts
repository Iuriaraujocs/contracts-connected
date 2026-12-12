import type { ErrorRequestHandler } from 'express'
import { DomainError } from './errors.js'

export const domainErrorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err)
    return
  }

  if (err instanceof DomainError) {
    res
      .status(err.statusCode)
      .type('application/json; charset=utf-8')
      .json({
        error: {
          code: err.code,
          message: err.message,
        },
      })
    return
  }

  process.stderr.write(
    `[error] ${err instanceof Error ? err.stack ?? err.message : String(err)}\n`,
  )

  res
    .status(500)
    .type('application/json; charset=utf-8')
    .json({
      error: {
        code: 'internal_error',
        message: 'An unexpected error occurred.',
      },
    })
}