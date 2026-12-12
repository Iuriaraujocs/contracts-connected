import {
  validationError,
  type DocumentErrorBody,
} from '../../documents/border-errors.js'
import { emptyFieldError } from '../border-errors.js'
import { amountInWordsFromUsdString } from './amount-in-words.js'

const SCOPE_AMOUNT_FIELD = 'scope_amount'
const SCOPE_AMOUNT_IN_WORDS_FIELD = 'scope_amount_in_words'

export type BuildEffectiveValuesOutcome =
  | { ok: true; values: Map<string, string> }
  | { ok: false; body: DocumentErrorBody }

export function buildEffectiveValues(
  fieldNames: string[],
  inputValues: Record<string, string>,
): BuildEffectiveValuesOutcome {
  const known = new Set(fieldNames)
  for (const key of Object.keys(inputValues)) {
    if (!known.has(key)) {
      return {
        ok: false,
        body: validationError(
          'The request contains unknown merge field values.',
        ),
      }
    }
  }

  const effective = new Map<string, string>()
  const requiresAmountInWords = known.has(SCOPE_AMOUNT_IN_WORDS_FIELD)

  for (const name of fieldNames) {
    if (name === SCOPE_AMOUNT_IN_WORDS_FIELD) {
      continue
    }

    const raw = inputValues[name]
    const trimmed = typeof raw === 'string' ? raw.trim() : ''
    if (trimmed === '') {
      return {
        ok: false,
        body: emptyFieldError(
          `Required merge field "${name}" is missing or empty.`,
        ),
      }
    }
    effective.set(name, trimmed)
  }

  if (requiresAmountInWords) {
    const amountWords = amountInWordsFromUsdString(
      effective.get(SCOPE_AMOUNT_FIELD) ?? '',
    )
    if (amountWords === '') {
      return {
        ok: false,
        body: emptyFieldError(
          `Required merge field "${SCOPE_AMOUNT_FIELD}" is missing, empty, or not a valid US dollar amount.`,
        ),
      }
    }
    effective.set(SCOPE_AMOUNT_IN_WORDS_FIELD, amountWords)
  }

  return { ok: true, values: effective }
}
