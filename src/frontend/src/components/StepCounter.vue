<script setup lang="ts">
const props = defineProps<{
  eyebrow: string
  step: number
  total: number
}>()

const fillWidth = `${Math.round((props.step / props.total) * 100)}%`
</script>

<template>
  <div class="mb-8 w-full">
    <div class="mb-2 flex items-end justify-between gap-3">
      <span
        class="font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted"
      >
        {{ eyebrow }}
      </span>
      <span class="text-sm text-muted">Step {{ step }} of {{ total }}</span>
    </div>
    <div class="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <div
        class="h-full bg-action transition-[width] duration-500"
        :style="{ width: fillWidth }"
      />
    </div>
  </div>
</template>
