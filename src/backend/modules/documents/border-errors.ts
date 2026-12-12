/** JSON error bodies for Zod/multipart border validation only. */

export type DocumentErrorBody = {
  error: {
    code: string
    message: string
  }
}

export function validationError(
  message = 'The request could not be validated.',
): DocumentErrorBody {
  return {
    error: {
      code: 'validation_error',
      message,
    },
  }
}

export function providerUnavailableError(
  message = 'The selected analysis provider is not available.',
): DocumentErrorBody {
  return {
    error: {
      code: 'provider_unavailable',
      message,
    },
  }
}