<script setup lang="ts">
import type { MergeFieldDetail } from '../../api/templates.types.js'
import FillField from './FillField.vue'

defineProps<{
  mergeFields: MergeFieldDetail[]
  values: Record<string, string>
}>()

const emit = defineEmits<{
  'update:value': [name: string, value: string]
}>()
</script>

<template>
  <div class="mt-4 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
    <FillField
      v-for="field in mergeFields"
      :key="field.name"
      :field="field"
      :values="values"
      @update:value="(name, value) => emit('update:value', name, value)"
    />
  </div>
</template>