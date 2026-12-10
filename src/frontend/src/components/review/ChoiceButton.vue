<script setup lang="ts">
defineProps<{
  label: string
  helper: string
  selected?: boolean
}>()
</script>

<template>
  <button
    type="button"
    class="mt-3 w-full rounded-lg border px-4 py-3 text-left transition-colors"
    :class="
      selected
        ? 'border-action bg-wash'
        : 'border-line bg-paper hover:border-action hover:bg-wash'
    "
  >
    <span class="flex items-start gap-3">
      <span
        class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-action"
        aria-hidden="true"
      >
        <slot name="icon" />
      </span>
      <span>
        <span class="block text-sm font-bold text-ink">{{ label }}</span>
        <span class="mt-1 block text-sm text-muted">{{ helper }}</span>
      </span>
    </span>
  </button>
</template>