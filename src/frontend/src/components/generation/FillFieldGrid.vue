<script setup lang="ts">
import { computed } from 'vue'
import type { MergeFieldDetail } from '../../api/templates.types.js'
import FillField from './FillField.vue'

const props = defineProps<{
  mergeFields: MergeFieldDetail[]
  values: Record<string, string>
  showValidation?: boolean
}>()

const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

/**
 * Fields that take the full row: the wide/long ones from the detail
 * (addresses, amount, text areas) plus, within each run of normal fields, a
 * trailing unpaired field — so a normal field never sits alone in half a row.
 */
const fullWidthNames = computed(() => {
  const full = new Set<string>()
  let run: string[] = []
  const flushRun = () => {
    if (run.length % 2 === 1) {
      full.add(run[run.length - 1] as string)
    }
    run = []
  }
  for (const field of props.mergeFields) {
    if (field.name === SCOPE_AMOUNT_IN_WORDS) {
      continue
    }
    if (field.wide || field.long) {
      flushRun()
      full.add(field.name)
    } else {
      run.push(field.name)
    }
  }
  flushRun()
  return full
})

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
      :full-width="fullWidthNames.has(field.name)"
      :show-validation="showValidation"
      @update:value="(name, value) => emit('update:value', name, value)"
    />
  </div>
</template>
