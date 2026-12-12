<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { suggestFieldName } from '../../api/templates.js'
import ButtonPrimary from '../ButtonPrimary.vue'
import Modal from '../Modal.vue'
import TextField from '../TextField.vue'

const props = defineProps<{
  open: boolean
  passage: string
  provider: string
}>()

const emit = defineEmits<{
  close: []
  confirm: [payload: { name: string; description: string }]
}>()

const name = ref('')
const description = ref('')
const suggesting = ref(false)
const suggestFailed = ref(false)
const validationMessage = ref<string | null>(null)

const titleId = 'additional-blank-title'

async function loadSuggestion() {
  if (!props.open || !props.passage.trim()) {
    return
  }
  suggesting.value = true
  suggestFailed.value = false
  try {
    const result = await suggestFieldName(props.passage, props.provider)
    name.value = result.name
    description.value = result.description
  } catch {
    suggestFailed.value = true
    name.value = ''
    description.value = ''
  } finally {
    suggesting.value = false
  }
}

watch(
  () => [props.open, props.passage] as const,
  ([open]) => {
    validationMessage.value = null
    if (open) {
      void loadSuggestion()
    }
  },
)

onMounted(() => {
  if (props.open) {
    void loadSuggestion()
  }
})

function onConfirm() {
  const trimmedName = name.value.trim()
  const trimmedDescription = description.value.trim()
  if (!trimmedName || !trimmedDescription) {
    validationMessage.value =
      'Give this blank a name and a short description.'
    return
  }
  validationMessage.value = null
  emit('confirm', { name: trimmedName, description: trimmedDescription })
}
</script>

<template>
  <Modal :open="open" :labelled-by="titleId" @close="emit('close')">
    <h2 :id="titleId" class="font-display text-xl font-semibold text-ink">
      What should change in this passage?
    </h2>
  <p class="mt-3 max-h-32 overflow-auto rounded-md bg-canvas px-3 py-2 text-sm text-ink">
      {{ passage }}
    </p>
    <p v-if="suggesting" class="mt-3 text-sm text-muted" role="status">
      Suggesting a name…
    </p>
    <p v-else-if="suggestFailed" class="mt-3 text-sm text-muted">
      You can type the name and description yourself.
    </p>

    <TextField id="additional-blank-name" v-model="name" class="mt-4" label="Name" />
    <TextField
      id="additional-blank-description"
      v-model="description"
      class="mt-3"
      label="Description"
    />

    <p v-if="validationMessage" class="mt-3 text-sm text-danger" role="alert">
      {{ validationMessage }}
    </p>

    <div class="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
      <ButtonPrimary class="mt-0!" @click="onConfirm">Add blank</ButtonPrimary>
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-md border border-line px-4 py-3 text-sm font-semibold"
        @click="emit('close')"
      >
        Cancel
      </button>
    </div>
  </Modal>
</template>