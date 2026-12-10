<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import type { MergeFieldDetail } from '../../api/templates.types.js'
import { useSuperDocView } from '../../composables/useSuperDocView.js'
import { applyPreviewValues } from '../../lib/generation/apply-preview-values.js'
import type { PreviewDocument } from '../../lib/generation/apply-preview-values.js'

const props = defineProps<{
  docxBlob: Blob
  mergeFields: MergeFieldDetail[]
  values: Record<string, string>
}>()

const { host, loading, mountBlob, teardown, getPreviewDocument } = useSuperDocView()

async function refreshPreview() {
  await nextTick()
  const mounted = await mountBlob(props.docxBlob)
  if (!mounted) {
    return
  }
  const doc = getPreviewDocument()
  if (doc) {
    await applyPreviewValues(doc as PreviewDocument, props.mergeFields, props.values)
  }
}

onMounted(() => {
  void refreshPreview()
})

watch(
  () => [props.values, props.docxBlob],
  () => {
    void refreshPreview()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  teardown()
})
</script>

<template>
  <div class="relative min-h-[280px]">
    <p
      v-if="loading"
      class="absolute inset-0 flex items-center justify-center text-sm text-muted"
      role="status"
    >
      Loading preview…
    </p>
    <div ref="host" class="min-h-[280px]" />
  </div>
</template>