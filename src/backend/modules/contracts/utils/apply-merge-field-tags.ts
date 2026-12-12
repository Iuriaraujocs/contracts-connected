import type { SuperDocDocument } from '@superdoc/sdk'

export async function applyMergeFieldTags(
  doc: SuperDocDocument,
  values: Map<string, string>,
): Promise<void> {
  for (const [tag, value] of values) {
    const selection = await doc.contentControls.selectByTag({ tag })
    for (const item of selection.items) {
      await doc.contentControls.text.setValue({
        target: item.target,
        value,
      })
    }
  }
}
