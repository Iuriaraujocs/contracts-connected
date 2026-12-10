<script setup lang="ts">
import { ref } from 'vue'
import IconFile from './icons/IconFile.vue'

const props = defineProps<{
  fileName: string | null
  disabled?: boolean
  opening?: boolean
}>()

const emit = defineEmits<{
  select: [file: File]
  reject: [message: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const isOver = ref(false)

function isWordFile(file: File): boolean {
  const name = file.name.trim().toLowerCase()
  return name.endsWith('.doc') || name.endsWith('.docx')
}

function handleFile(file: File) {
  if (!isWordFile(file)) {
    emit(
      'reject',
      'We couldn\'t open that file, so nothing was saved. Your title and category are still here. Choose a Word subcontract and try again.',
    )
    return
  }
  emit('select', file)
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    handleFile(file)
  }
  target.value = ''
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  isOver.value = false
  if (props.disabled || props.opening) {
    return
  }
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    handleFile(file)
  }
}
</script>

<template>
  <div
    class="rounded-2xl border-2 border-dashed border-line bg-[var(--color-primary-soft)]/40 px-5 py-8 text-center transition-colors"
    :class="isOver ? 'border-ink bg-paper' : ''"
    :aria-busy="opening ? 'true' : undefined"
    @dragover.prevent="isOver = true"
    @dragleave.prevent="isOver = false"
    @drop="onDrop"
  >
    <div v-if="opening" class="file-spin" aria-hidden="true" />
    <div
      v-else
      class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-paper text-action"
    >
      <IconFile />
    </div>
    <strong class="block text-ink" :role="opening ? 'status' : undefined">
      {{
        opening ? 'Opening your file…' : (fileName ?? 'Drop a Word file here')
      }}
    </strong>
    <p class="mt-1 text-sm text-muted">One Word file from your computer.</p>
    <label
      class="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-3 py-2 text-sm font-bold text-ink"
      :class="disabled || opening ? 'pointer-events-none opacity-50' : ''"
    >
      Choose a file
      <input
        ref="inputRef"
        class="sr-only"
        type="file"
        accept=".doc,.docx"
        :disabled="disabled || opening"
        @change="onChange"
      />
    </label>
  </div>
</template>