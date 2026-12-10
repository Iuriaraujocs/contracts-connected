<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div class="rounded-lg border border-line bg-surface">
    <div
      class="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3"
    >
      <p class="text-sm font-semibold text-ink">{{ title }}</p>
      <p class="text-xs text-muted">Page 1 of 1</p>
    </div>
    <div class="min-h-[320px] bg-paper p-2">
      <slot />
    </div>
  </div>
</template>