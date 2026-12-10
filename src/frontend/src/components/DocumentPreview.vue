<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { SuperDoc } from 'superdoc'
import 'superdoc/style.css'

const props = defineProps<{
  file: File | null
}>()

const previewLoading = ref(false)

const host = ref<HTMLElement | null>(null)
let instance: SuperDoc | null = null

function teardown() {
  instance?.destroy()
  instance = null
}

async function mountPreview(file: File) {
  if (!host.value) {
    return
  }
  teardown()
  try {
    const buffer = await file.arrayBuffer()
    const blob = new Blob([buffer], {
      type:
        file.type ||
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })
    instance = new SuperDoc({
      selector: host.value,
      document: blob,
      documentMode: 'viewing',
    })
    previewLoading.value = false
  } catch {
    teardown()
    previewLoading.value = false
  }
}

watch(
  () => props.file,
  async (file) => {
    if (file) {
      previewLoading.value = true
      await nextTick()
      await mountPreview(file)
      return
    }
    teardown()
    previewLoading.value = false
  },
)

onBeforeUnmount(() => {
  teardown()
})
</script>

<template>
  <section
    v-if="file"
    class="relative mt-8 w-full"
    aria-label="Document preview"
    :aria-busy="previewLoading ? 'true' : undefined"
  >
    <div
      v-if="previewLoading"
      class="absolute inset-0 z-10 grid place-items-center rounded-lg border border-line bg-paper/90"
    >
      <div class="text-center">
        <div class="file-spin" aria-hidden="true" />
        <p class="text-sm font-semibold text-ink" role="status">
          Opening preview…
        </p>
      </div>
    </div>
    <div
      ref="host"
      class="min-h-[320px] rounded-lg border border-line bg-paper p-4 font-doc shadow-[var(--shadow-page)]"
    />
  </section>
</template>
