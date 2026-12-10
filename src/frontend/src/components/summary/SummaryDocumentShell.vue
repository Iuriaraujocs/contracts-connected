<script setup lang="ts">
defineProps<{
  fileName: string
}>()
</script>

<template>
  <div class="rounded-lg border border-line bg-surface">
    <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3">
      <p class="text-sm font-semibold text-ink">{{ fileName }}</p>
      <p class="text-xs text-muted">Click a passage to add a blank</p>
    </div>
    <slot />
  </div>
</template>