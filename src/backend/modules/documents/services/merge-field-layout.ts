const LONG_SNIPPET_CHARS = 120

export function deriveMergeFieldLayout(
  name: string,
  snippet: string,
): { wide: boolean; long: boolean } {
  const wide =
    name === 'scope_amount' ||
    name.endsWith('_address') ||
    snippet.length > 80
  const long =
    name === 'scope_description' ||
    snippet.length >= LONG_SNIPPET_CHARS

  return { wide, long }
}