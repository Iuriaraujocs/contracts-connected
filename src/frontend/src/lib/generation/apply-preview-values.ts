import type { MergeFieldDetail } from '../../api/templates.types.js'
import { buildEffectiveValuesMap } from './effective-values.js'

export type PreviewContentControls = {
  selectByTag: (opts: {
    tag: string
  }) => Promise<{ items: Array<{ target: unknown }> }>
  text: {
    setValue: (opts: { target: unknown; value: string }) => Promise<void>
  }
}

export type PreviewDocument = {
  contentControls: PreviewContentControls
}

export async function applyPreviewValues(
  doc: PreviewDocument,
  mergeFields: MergeFieldDetail[],
  values: Record<string, string>,
): Promise<void> {
  const effective = buildEffectiveValuesMap(mergeFields, values)

  for (const [tag, value] of effective) {
    const selection = await doc.contentControls.selectByTag({ tag })
    for (const item of selection.items) {
      await doc.contentControls.text.setValue({
        target: item.target,
        value,
      })
    }
  }
}