<script setup lang="ts">
defineProps<{
  id: string
  label: string
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  errorId?: string
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="mt-4 block text-sm font-bold text-ink" :for="id">
    {{ label }}
  </label>
  <textarea
    :id="id"
    v-model="model"
    rows="3"
    class="mt-1 w-full rounded-md border bg-paper px-3 py-2.5 text-sm text-ink"
    :class="invalid ? 'border-danger-ink' : 'border-line'"
    :placeholder="placeholder"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="invalid ? errorId : undefined"
    :disabled="disabled"
  />
</template>
