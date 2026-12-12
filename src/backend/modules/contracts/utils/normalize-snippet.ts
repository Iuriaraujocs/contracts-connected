export function normalizeSnippet(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}
