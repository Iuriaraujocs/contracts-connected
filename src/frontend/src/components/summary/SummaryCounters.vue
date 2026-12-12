<script setup lang="ts">
defineProps<{
  variableCount: number
  fixedCount: number
  additionalCount: number
}>()
</script>

<template>
  <dl class="mt-4 space-y-2 text-sm">
    <div
      class="flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm"
    >
      <dt class="text-muted">Blanks that change</dt>
      <dd class="font-semibold text-ink">{{ variableCount }}</dd>
    </div>
    <div
      class="flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm"
    >
      <dt class="text-muted">Kept as written</dt>
      <dd class="font-semibold text-ink">{{ fixedCount }}</dd>
    </div>
    <div
      class="flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm"
    >
      <dt class="text-muted">Additional blanks</dt>
      <dd class="font-semibold text-ink">{{ additionalCount }}</dd>
    </div>
    <p class="text-xs text-muted">
      Additional blanks are included in the blanks that change.
    </p>
  </dl>
</template>
