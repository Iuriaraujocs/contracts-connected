<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  index: number
  total: number
  decided: boolean
}>()

const label = computed(() => `Blank ${props.index + 1} of ${props.total}`)
const subtitle = computed(() => (props.decided ? 'Decided' : 'Needs a decision'))
</script>

<template>
  <div>
    <p class="text-lg font-bold text-ink">{{ label }}</p>
    <p class="text-sm text-muted">{{ subtitle }}</p>
  </div>
</template>