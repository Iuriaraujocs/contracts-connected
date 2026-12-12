import { describe, expect, it, vi } from 'vitest'
import type { Request, Response, NextFunction } from 'express'
import { domainErrorHandler } from '../../shared/error-handler.js'
import {
  NoAcceptedFieldError,
  NotFoundError,
} from '../../shared/errors.js'

function createMockResponse() {
  const res = {
    headersSent: false,
    statusCode: 0,
    body: undefined as unknown,
    type: vi.fn().mockReturnThis(),
    status(code: number) {
      this.statusCode = code
      return this
    },
    json(payload: unknown) {
      this.body = payload
      return this
    },
  }
  return res as unknown as Response & {
    statusCode: number
    body: unknown
  }
}

describe('domainErrorHandler', () => {
  it('maps NotFoundError to 404 not_found', () => {
    const res = createMockResponse()
    const next = vi.fn()

    domainErrorHandler(
      new NotFoundError(),
      {} as Request,
      res,
      next as NextFunction,
    )

    expect(res.statusCode).toBe(404)
    expect(res.body).toEqual({
      error: {
        code: 'not_found',
        message: 'The requested template was not found.',
      },
    })
    expect(next).not.toHaveBeenCalled()
  })

  it('maps NoAcceptedFieldError to 422 no_accepted_field', () => {
    const res = createMockResponse()
    const next = vi.fn()

    domainErrorHandler(
      new NoAcceptedFieldError(),
      {} as Request,
      res,
      next as NextFunction,
    )

    expect(res.statusCode).toBe(422)
    expect(res.body).toEqual({
      error: {
        code: 'no_accepted_field',
        message: 'At least one blank that changes is required.',
      },
    })
  })

  it('maps generic errors to 500 internal_error without stack in body', () => {
    const res = createMockResponse()
    const next = vi.fn()
    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)

    domainErrorHandler(new Error('boom'), {} as Request, res, next as NextFunction)

    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({
      error: {
        code: 'internal_error',
        message: 'An unexpected error occurred.',
      },
    })
    expect(stderr).toHaveBeenCalled()
    stderr.mockRestore()
  })
})