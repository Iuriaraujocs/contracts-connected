export type DocumentErrorCode = 'file_unreadable' | 'provider_unavailable'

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
