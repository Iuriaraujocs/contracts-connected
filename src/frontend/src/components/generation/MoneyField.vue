<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { amountInWords } from '../../lib/amount-in-words.js'
import TextField from '../TextField.vue'

const props = defineProps<{
  id: string
  label: string
}>()

const model = defineModel<string>({ required: true })

const debouncedHint = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

const hintText = computed(() => {
  if (!debouncedHint.value) {
    return ''
  }
  return `Written out as: ${debouncedHint.value}. You don't type this.`
})

watch(
  model,
  (value) => {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      debouncedHint.value = amountInWords(value)
    }, 150)
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <TextField :id="id" v-model="model" :label="label" />
    <p v-if="hintText" class="mt-1 text-xs text-muted">
      {{ hintText }}
    </p>
  </div>
</template>