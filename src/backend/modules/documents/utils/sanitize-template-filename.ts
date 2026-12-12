const LEADING_DOTS = /^\.+/

export function sanitizeTemplateFilename(title: string): string {
  const trimmed = title.trim()
  if (trimmed === '') {
    return 'generated-contract'
  }

  const safe = trimmed
    .replace(/\.\./g, '_')
    .replace(/[/\\]/g, '_')
    .replace(/[<>:"|?*]/g, '_')
    .replace(LEADING_DOTS, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120)

  if (safe === '' || /^_+$/.test(safe)) {
    return 'generated-contract'
  }

  return safe
}
