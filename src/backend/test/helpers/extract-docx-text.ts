import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'

export function extractDocxPlainText(filePath: string): string {
  const buffer = readFileSync(filePath)
  const archive = unzipSync(new Uint8Array(buffer))
  const documentXml = archive['word/document.xml']
  if (!documentXml) {
    throw new Error(`Missing word/document.xml in ${filePath}`)
  }
  const xml = new TextDecoder().decode(documentXml)
  const withBreaks = xml
    .replace(/<w:tab[^/]*\/>/g, '\t')
    .replace(/<w:br[^/]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
  const plain = withBreaks.replace(/<[^>]+>/g, '')
  return plain
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
