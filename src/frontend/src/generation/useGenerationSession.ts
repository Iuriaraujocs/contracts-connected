import { computed, ref } from 'vue'
import type { MergeFieldDetail, TemplateDetail } from '../api/templates.types.js'

export type GenerationSession = {
  templateId: string
  title: string
  mergeFields: MergeFieldDetail[]
  values: Record<string, string>
  initialValues: Record<string, string>
  visitedReview: boolean
  downloaded: boolean
  docxBlob?: Blob
}

const sessionRef = ref<GenerationSession | null>(null)

export const generationSession = computed(() => sessionRef.value)

function initialValuesFromDetail(detail: TemplateDetail): Record<string, string> {
  const values: Record<string, string> = {}
  for (const field of detail.mergeFields) {
    values[field.name] = field.sourceValue?.trim()
      ? field.sourceValue
      : ''
  }
  return values
}

export function getGenerationSession(): GenerationSession | null {
  return sessionRef.value
}

export function hasGenerationSession(): boolean {
  return sessionRef.value !== null
}

export function startFromTemplate(detail: TemplateDetail): void {
  const values = initialValuesFromDetail(detail)
  sessionRef.value = {
    templateId: detail.id,
    title: detail.title,
    mergeFields: [...detail.mergeFields],
    values,
    initialValues: { ...values },
    visitedReview: false,
    downloaded: false,
  }
}

export function setGenerationValue(name: string, value: string): void {
  if (!sessionRef.value) {
    return
  }
  sessionRef.value = {
    ...sessionRef.value,
    values: { ...sessionRef.value.values, [name]: value },
  }
}

export function markVisitedReview(): void {
  if (!sessionRef.value) {
    return
  }
  sessionRef.value = { ...sessionRef.value, visitedReview: true }
}

export function markDownloaded(): void {
  if (!sessionRef.value) {
    return
  }
  sessionRef.value = { ...sessionRef.value, downloaded: true }
}

export function cacheGenerationDocx(blob: Blob): void {
  if (!sessionRef.value) {
    return
  }
  sessionRef.value = { ...sessionRef.value, docxBlob: blob }
}

export function dirtyGeneration(): boolean {
  const session = sessionRef.value
  if (!session) {
    return false
  }
  for (const field of session.mergeFields) {
    const current = String(session.values[field.name] ?? '').trim()
    const initial = String(session.initialValues[field.name] ?? '').trim()
    if (current !== initial) {
      return true
    }
  }
  return false
}

export function clearGeneration(): void {
  sessionRef.value = null
}