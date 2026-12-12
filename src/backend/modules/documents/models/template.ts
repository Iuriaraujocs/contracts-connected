export type TemplateListItem = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}

export type MergeFieldDetail = {
  name: string
  description: string
  snippet: string
  sourceValue: string | null
  definitionSource: 'accepted_suggestion' | 'additional_field'
  wide: boolean
  long: boolean
}

export type TemplateDetail = {
  id: string
  title: string
  category: string | null
  sourceFileName: string
  confirmedAt: string
  mergeFields: MergeFieldDetail[]
}

export type TemplateMergeField = {
  name: string
  snippet: string
  bodyOccurrences: number
  headerOccurrences: number
  footerOccurrences: number
}

export type TemplateForGeneration = {
  id: string
  title: string
  docxBlob: Buffer
  fields: TemplateMergeField[]
}

export type ConfirmTemplateSuccess = {
  id: string
  title: string
  category: string | null
  confirmedAt: string
  mergeFieldCount: number
}
