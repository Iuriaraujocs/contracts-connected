import type { MergeFieldDetail } from '../../api/templates.types.js'
import { amountInWords } from '../amount-in-words.js'

const SCOPE_AMOUNT = 'scope_amount'
const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

export function emptyRequiredFields(
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
): string[] {
  const names = new Set(mergeFields.map((field) => field.name))
  const requiresAmountInWords = names.has(SCOPE_AMOUNT_IN_WORDS)
  const empty: string[] = []

  for (const field of mergeFields) {
    if (field.name === SCOPE_AMOUNT_IN_WORDS) {
      continue
    }
    if (String(values[field.name] ?? '').trim() === '') {
      empty.push(field.description)
    }
  }

  if (requiresAmountInWords) {
    const words = amountInWords(values[SCOPE_AMOUNT] ?? '')
    if (words === '' && !empty.some((d) => d.includes('amount'))) {
      const amountField = mergeFields.find((f) => f.name === SCOPE_AMOUNT)
      if (amountField && String(values[SCOPE_AMOUNT] ?? '').trim() !== '') {
        empty.push(amountField.description)
      }
    }
  }

  return empty
}