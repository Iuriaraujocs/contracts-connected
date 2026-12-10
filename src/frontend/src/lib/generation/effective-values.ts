import type { MergeFieldDetail } from '../../api/templates.types.js'
import { amountInWords } from '../amount-in-words.js'

const SCOPE_AMOUNT = 'scope_amount'
const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

export function buildEffectiveValuesMap(
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
): Map<string, string> {
  const effective = new Map<string, string>()
  const fieldNames = new Set(mergeFields.map((field) => field.name))
  const hasAmountInWords = fieldNames.has(SCOPE_AMOUNT_IN_WORDS)

  for (const field of mergeFields) {
    if (field.name === SCOPE_AMOUNT_IN_WORDS) {
      continue
    }
    const trimmed = String(values[field.name] ?? '').trim()
    if (trimmed !== '') {
      effective.set(field.name, trimmed)
    }
  }

  if (hasAmountInWords) {
    const words = amountInWords(values[SCOPE_AMOUNT] ?? '')
    if (words) {
      effective.set(SCOPE_AMOUNT_IN_WORDS, words)
    }
  }

  return effective
}