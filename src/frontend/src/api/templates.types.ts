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
