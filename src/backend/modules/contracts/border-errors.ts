import type { DocumentErrorBody } from '../documents/border-errors.js'

export function emptyFieldError(
  message = 'A required merge field value is missing or empty.',
): DocumentErrorBody {
  return {
    error: {
      code: 'empty_field',
      message,
    },
  }
}
