import type { MergeFieldDetail } from '../../api/templates.types.js'

const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

export function emptyRequiredFields(
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
): string[] {
  const empty: string[] = []

  for (const field of mergeFields) {
    if (field.name === SCOPE_AMOUNT_IN_WORDS) {
      continue
    }
    if (String(values[field.name] ?? '').trim() === '') {
      empty.push(field.description)
    }
  }

  return empty
}
