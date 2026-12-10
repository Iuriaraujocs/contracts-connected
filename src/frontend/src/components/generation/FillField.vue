<script setup lang="ts">
import { computed } from 'vue'
import type { MergeFieldDetail } from '../../api/templates.types.js'
import TextField from '../TextField.vue'
import TextArea from '../TextArea.vue'
import MoneyField from './MoneyField.vue'

const SCOPE_AMOUNT = 'scope_amount'
const SCOPE_AMOUNT_IN_WORDS = 'scope_amount_in_words'

const props = defineProps<{
  field: MergeFieldDetail
  values: Record<string, string>
}>()

const emit = defineEmits<{
  'update:value': [name: string, value: string]
}>()

const hidden = computed(() => props.field.name === SCOPE_AMOUNT_IN_WORDS)

const fieldId = computed(() => `field-${props.field.name}`)

const spanClass = computed(() =>
  props.field.wide || props.field.long ? 'sm:col-span-2' : '',
)

function onInput(value: string) {
  emit('update:value', props.field.name, value)
}
</script>

<template>
  <div v-if="!hidden" :class="spanClass">
    <MoneyField
      v-if="field.name === SCOPE_AMOUNT"
      :id="fieldId"
      :label="field.description"
      :model-value="values[field.name] ?? ''"
      @update:model-value="onInput"
    />
    <TextArea
      v-else-if="field.long"
      :id="fieldId"
      :label="field.description"
      :model-value="values[field.name] ?? ''"
      @update:model-value="onInput"
    />
    <TextField
      v-else
      :id="fieldId"
      :label="field.description"
      :model-value="values[field.name] ?? ''"
      @update:model-value="onInput"
    />
  </div>
</template>