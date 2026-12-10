export type DocumentErrorCode =
  | 'file_unreadable'
  | 'provider_unavailable'
  | 'title_taken'
  | 'no_accepted_field'
  | 'not_found'
  | 'validation_error'

export type DocumentErrorBody = {
  error: {
    code: DocumentErrorCode
    message: string
  }
}

export function fileUnreadableError(
  message = 'The uploaded file could not be read.',
): DocumentErrorBody {
  return {
    error: {
      code: 'file_unreadable',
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

export function titleTakenError(
  message = 'A template with this title already exists.',
): DocumentErrorBody {
  return {
    error: {
      code: 'title_taken',
      message,
    },
  }
}

export function noAcceptedFieldError(
  message = 'At least one accepted suggestion field is required.',
): DocumentErrorBody {
  return {
    error: {
      code: 'no_accepted_field',
      message,
    },
  }
}

export function notFoundError(
  message = 'The requested template was not found.',
): DocumentErrorBody {
  return {
    error: {
      code: 'not_found',
      message,
    },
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
