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
  showValidation?: boolean
  fullWidth?: boolean
}>()

const emit = defineEmits<{
  'update:value': [name: string, value: string]
}>()

const hidden = computed(() => props.field.name === SCOPE_AMOUNT_IN_WORDS)

const fieldId = computed(() => `field-${props.field.name}`)

const spanClass = computed(() =>
  props.fullWidth || props.field.wide || props.field.long
    ? 'min-w-0 sm:col-span-2'
    : 'min-w-0 sm:col-span-1',
)

const errorId = computed(() => `form-error-${props.field.name}`)

const fieldInvalid = computed(
  () =>
    !!props.showValidation &&
    !hidden.value &&
    String(props.values[props.field.name] ?? '').trim() === '',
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
      :placeholder="field.sourceValue || undefined"
      :model-value="values[field.name] ?? ''"
      :invalid="fieldInvalid"
      :error-id="errorId"
      @update:model-value="onInput"
    />
    <TextArea
      v-else-if="field.long"
      :id="fieldId"
      :label="field.description"
      :placeholder="field.sourceValue || undefined"
      :model-value="values[field.name] ?? ''"
      :invalid="fieldInvalid"
      :error-id="errorId"
      @update:model-value="onInput"
    />
    <TextField
      v-else
      :id="fieldId"
      :label="field.description"
      :placeholder="field.sourceValue || undefined"
      :model-value="values[field.name] ?? ''"
      :invalid="fieldInvalid"
      :error-id="errorId"
      @update:model-value="onInput"
    />
    <p
      v-if="fieldInvalid"
      :id="errorId"
      class="mt-1 text-sm text-danger-ink"
      role="alert"
    >
      This field is required.
    </p>
  </div>
</template>
