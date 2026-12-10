export const UNCERTAIN_VALIDATION_MESSAGE =
  'Give this blank a name and a short description.'

export type UncertainValidationResult = {
  valid: boolean
  message: string | null
  focusField: 'name' | 'description' | null
}

export function validateUncertainVariable(
  name: string,
  description: string,
): UncertainValidationResult {
  const trimmedName = name.trim()
  const trimmedDescription = description.trim()

  if (!trimmedName) {
    return {
      valid: false,
      message: UNCERTAIN_VALIDATION_MESSAGE,
      focusField: 'name',
    }
  }
  if (!trimmedDescription) {
    return {
      valid: false,
      message: UNCERTAIN_VALIDATION_MESSAGE,
      focusField: 'description',
    }
  }
  return {
    valid: true,
    message: null,
    focusField: null,
  }
}