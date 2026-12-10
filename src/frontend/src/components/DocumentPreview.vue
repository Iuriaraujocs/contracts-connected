<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import 'superdoc/style.css'
import { useSuperDocView } from '../composables/useSuperDocView.js'

const props = defineProps<{
  file: File | null
}>()

const { host, loading, mountWhenReady, teardown } = useSuperDocView()

watch(
  () => props.file,
  async (file) => {
    if (file) {
      await mountWhenReady(file)
      return
    }
    teardown()
  },
  { immediate: true },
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
    :aria-busy="loading ? 'true' : undefined"
  >
    <div
      v-if="loading"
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