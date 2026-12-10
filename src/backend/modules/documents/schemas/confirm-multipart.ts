import { z } from 'zod'
import {
  noAcceptedFieldError,
  validationError,
  type DocumentErrorBody,
} from '../errors.js'

export const mergeFieldDefinitionSourceSchema = z.enum([
  'accepted_suggestion',
  'additional_field',
])

export const mergeFieldInputSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  snippet: z.string(),
  sourceValue: z.string().nullable().optional(),
  bodyOccurrences: z.number().int().nonnegative(),
  headerOccurrences: z.number().int().nonnegative(),
  footerOccurrences: z.number().int().nonnegative(),
  definitionSource: mergeFieldDefinitionSourceSchema,
})

export type MergeFieldInput = z.infer<typeof mergeFieldInputSchema>

const mergeFieldsArraySchema = z.array(mergeFieldInputSchema).min(1)

export type ConfirmMultipartFields = {
  title: string
  category: string | null
  mergeFields: MergeFieldInput[]
}

export function parseConfirmMultipartFields(input: {
  title: unknown
  category: unknown
  mergeFieldsJson: unknown
}):
  | { ok: true; data: ConfirmMultipartFields }
  | { ok: false; body: DocumentErrorBody } {
  if (typeof input.title !== 'string' || input.title.trim() === '') {
    return {
      ok: false,
      body: validationError('Template title is required.'),
    }
  }

  let category: string | null = null
  if (
    input.category !== undefined &&
    input.category !== null &&
    String(input.category).trim() !== ''
  ) {
    if (typeof input.category !== 'string') {
      return {
        ok: false,
        body: validationError('Category must be a string.'),
      }
    }
    category = input.category.trim()
  }

  if (
    typeof input.mergeFieldsJson !== 'string' ||
    input.mergeFieldsJson.trim() === ''
  ) {
    return {
      ok: false,
      body: validationError('mergeFields JSON is required.'),
    }
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(input.mergeFieldsJson)
  } catch {
    return {
      ok: false,
      body: validationError('mergeFields must be valid JSON.'),
    }
  }

  const arrayParsed = mergeFieldsArraySchema.safeParse(parsedJson)
  if (!arrayParsed.success) {
    return {
      ok: false,
      body: validationError('mergeFields must be a non-empty array of fields.'),
    }
  }

  const hasAccepted = arrayParsed.data.some(
    (field) => field.definitionSource === 'accepted_suggestion',
  )
  if (!hasAccepted) {
    return { ok: false, body: noAcceptedFieldError() }
  }

  return {
    ok: true,
    data: {
      title: input.title.trim(),
      category,
      mergeFields: arrayParsed.data,
    },
  }
}
