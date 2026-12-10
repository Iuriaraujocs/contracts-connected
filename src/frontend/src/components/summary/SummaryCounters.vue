<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  variableCount: number
  fixedCount: number
  additionalCount: number
}>()

const additionalHint = computed(() =>
  props.additionalCount > 0
    ? 'Additional blanks count toward blanks that change.'
    : null,
)
</script>

<template>
  <dl class="mt-4 space-y-2 text-sm">
    <div class="flex justify-between gap-4">
      <dt class="text-muted">Blanks that change</dt>
      <dd class="font-semibold text-ink">{{ variableCount }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-muted">Kept as written</dt>
      <dd class="font-semibold text-ink">{{ fixedCount }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-muted">Additional blanks</dt>
      <dd class="font-semibold text-ink">{{ additionalCount }}</dd>
    </div>
    <p v-if="additionalHint" class="text-xs text-muted">{{ additionalHint }}</p>
  </dl>
</template>