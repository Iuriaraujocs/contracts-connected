<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  index: number
  total: number
}>()

const width = computed(() => {
  if (props.total <= 0) {
    return '0%'
  }
  return `${Math.round(((props.index + 1) / props.total) * 100)}%`
})
</script>

<template>
  <div
    class="mt-3 h-1 overflow-hidden rounded-full bg-line"
    role="progressbar"
    :aria-valuenow="index + 1"
    :aria-valuemin="1"
    :aria-valuemax="total"
  >
    <div class="h-full bg-action transition-[width] duration-300" :style="{ width }" />
  </div>
</template>