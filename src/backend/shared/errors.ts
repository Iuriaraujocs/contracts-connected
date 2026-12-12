export type DomainErrorCode =
  | 'file_unreadable'
  | 'validation_error'
  | 'empty_field'
  | 'title_taken'
  | 'no_accepted_field'
  | 'provider_unavailable'
  | 'not_found'

export class DomainError extends Error {
  readonly code: DomainErrorCode
  readonly statusCode: number

  constructor(code: DomainErrorCode, message: string, statusCode: number) {
    super(message)
    this.name = 'DomainError'
    this.code = code
    this.statusCode = statusCode
  }
}

export class FileUnreadableError extends DomainError {
  constructor(message = 'The uploaded file could not be read.') {
    super('file_unreadable', message, 422)
    this.name = 'FileUnreadableError'
  }
}

export class ValidationError extends DomainError {
  constructor(message = 'The request could not be validated.') {
    super('validation_error', message, 422)
    this.name = 'ValidationError'
  }
}

export class EmptyFieldError extends DomainError {
  constructor(message = 'A required merge field value is missing or empty.') {
    super('empty_field', message, 422)
    this.name = 'EmptyFieldError'
  }
}

export class TitleTakenError extends DomainError {
  constructor(message = 'A template with this title already exists.') {
    super('title_taken', message, 422)
    this.name = 'TitleTakenError'
  }
}

export class NoAcceptedFieldError extends DomainError {
  constructor(message = 'At least one blank that changes is required.') {
    super('no_accepted_field', message, 422)
    this.name = 'NoAcceptedFieldError'
  }
}

export class ProviderUnavailableError extends DomainError {
  constructor(message = 'The selected analysis provider is not available.') {
    super('provider_unavailable', message, 422)
    this.name = 'ProviderUnavailableError'
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'The requested template was not found.') {
    super('not_found', message, 404)
    this.name = 'NotFoundError'
  }
}