<script setup lang="ts">
import IconFile from '../icons/IconFile.vue'

defineProps<{
  fileName: string
  pageLabel?: string
}>()
</script>

<template>
  <div class="rounded-xl border border-line bg-paper shadow-card">
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3"
    >
      <div class="flex items-center gap-2 text-sm font-semibold text-ink">
        <IconFile />
        <span>{{ fileName }}</span>
      </div>
      <p class="text-xs font-mono uppercase tracking-wide text-muted">
        {{ pageLabel ?? 'Page 1 of 1' }}
      </p>
    </div>
    <slot />
  </div>
</template>