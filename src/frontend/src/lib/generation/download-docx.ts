import type { TemplatesApiError } from '../../api/templates.js'
import type { GenerationSession } from '../../generation/useGenerationSession.js'
import { generateTemplateDocx } from '../../api/templates.js'
import { buildGeneratePayload } from './build-generate-payload.js'

export type DownloadDocxResult =
  | { ok: true; blob: Blob; filename: string }
  | { ok: false; error: TemplatesApiError; status: number }

function filenameFromDisposition(header: string | null): string | null {
  if (!header) {
    return null
  }
  const match = /filename="([^"]+)"/i.exec(header)
  return match?.[1] ?? null
}

export async function downloadDocxFromSession(
  session: GenerationSession,
): Promise<DownloadDocxResult> {
  const payload = buildGeneratePayload(session)
  const response = await generateTemplateDocx(session.templateId, payload.values)

  if (!response.ok) {
    return {
      ok: false,
      error: response.body,
      status: response.status,
    }
  }

  const fromHeader = filenameFromDisposition(
    response.headers.get('Content-Disposition'),
  )
  const filename = fromHeader ?? `${session.title.replace(/\s+/g, '_')}.docx`

  return { ok: true, blob: response.blob, filename }
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}