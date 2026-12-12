<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import 'superdoc/style.css'
import type { MergeFieldDetail } from '../../api/templates.types.js'
import { useSuperDocView } from '../../composables/useSuperDocView.js'
import { decorateGenerationMarks } from '../../lib/generation/decorate-generation-marks.js'

const props = defineProps<{
  docxBlob: Blob
  mergeFields: MergeFieldDetail[]
  values: Record<string, string>
  /**
   * True when the blob is the server-generated document: the values are
   * already in the document, so the DOM pass only wraps them in marks.
   * False for the original template blob, where the pass renders the values
   * (or the still-to-fill-in label) over the snippets.
   */
  marksOnly?: boolean
}>()

const {
  host,
  loading,
  mountBlob,
  teardown,
  observeContent,
  withoutObservingContent,
} = useSuperDocView()

let decorateTimer: ReturnType<typeof setTimeout> | undefined
let previewGeneration = 0

function runDecorate() {
  const root = host.value
  if (!root) {
    return
  }
  withoutObservingContent(() => {
    decorateGenerationMarks(root, props.mergeFields, props.values, {
      marksOnly: props.marksOnly ?? false,
    })
  })
}

function scheduleDecorate() {
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
  decorateTimer = setTimeout(() => {
    runDecorate()
  }, 80)
}

async function refreshPreview() {
  const generation = ++previewGeneration
  await nextTick()
  const mounted = await mountBlob(props.docxBlob)
  if (!mounted || generation !== previewGeneration) {
    return
  }
  observeContent(scheduleDecorate)
  scheduleDecorate()
}

onMounted(() => {
  void refreshPreview()
})

watch(
  () => [props.values, props.docxBlob, props.mergeFields, props.marksOnly],
  () => {
    void refreshPreview()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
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
