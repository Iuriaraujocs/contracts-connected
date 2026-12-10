<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { analyzeTemplate, type AnalyzeApiError } from '../api/templates.js'
import { analysisProviderKey } from '../injection-keys.js'
import ButtonPrimary from '../components/ButtonPrimary.vue'
import DocumentPreview from '../components/DocumentPreview.vue'
import FileDropzone from '../components/FileDropzone.vue'
import IconArrow from '../components/icons/IconArrow.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'
import TextField from '../components/TextField.vue'

const analysisProvider = inject(analysisProviderKey)
if (!analysisProvider) {
  throw new Error('analysisProvider is not provided')
}

const title = ref('')
const category = ref('')
const selectedFile = ref<File | null>(null)
const fileName = computed(() => selectedFile.value?.name ?? null)
const loading = ref(false)
const openingFile = ref(false)
const providerError = ref<string | null>(null)
const titleError = ref(false)

const FILE_OPEN_MS = 700

let fileOpenTimer: ReturnType<typeof setTimeout> | undefined

const formLocked = computed(() => loading.value || openingFile.value)

onBeforeUnmount(() => {
  if (fileOpenTimer !== undefined) {
    clearTimeout(fileOpenTimer)
  }
})

function providerLabel(value: string): string {
  if (value === 'groq') {
    return 'Groq'
  }
  if (value === 'gemini') {
    return 'Gemini'
  }
  return 'Demo'
}

function onFileSelect(file: File) {
  if (fileOpenTimer !== undefined) {
    clearTimeout(fileOpenTimer)
  }
  providerError.value = null
  openingFile.value = true
  selectedFile.value = null
  fileOpenTimer = setTimeout(() => {
    fileOpenTimer = undefined
    selectedFile.value = file
    openingFile.value = false
  }, FILE_OPEN_MS)
}

async function readDocument() {
  titleError.value = false
  providerError.value = null

  if (!title.value.trim()) {
    titleError.value = true
    return
  }
  if (!selectedFile.value) {
    providerError.value = 'Choose a Word file to continue.'
    return
  }
  if (openingFile.value) {
    return
  }

  const providerChoice = analysisProvider!.value
  loading.value = true
  try {
    await analyzeTemplate(selectedFile.value, providerChoice)
  } catch (err) {
    const apiErr = err as AnalyzeApiError
    if (apiErr?.error?.code === 'provider_unavailable') {
      const who = providerLabel(providerChoice)
      providerError.value = `${who} didn't send a reading back. Your title, category, and file are still here. Choose another option in the corner and read the file again.`
    } else if (apiErr?.error?.message) {
      providerError.value = apiErr.error.message
    } else {
      providerError.value = 'We could not read the document. Please try again.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="flow-column py-6">
    <div class="w-full">
      <StepCounter eyebrow="New template" :step="1" :total="4" />
      <StepIntro
        title="Let's prepare your template."
        subtitle="Start with a subcontract you already use. We'll help you see what can change from one subcontract to the next."
      />

      <article
        class="relative rounded-2xl border border-line bg-paper px-6 py-8 shadow-card md:px-10"
      >
        <div
          v-if="loading"
          class="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-paper/85 px-6 backdrop-blur-[2px]"
          aria-busy="true"
        >
          <div class="max-w-sm text-center">
            <div
              class="file-spin mx-auto mb-4 h-9 w-9 border-[2.5px]"
              aria-hidden="true"
            />
            <p class="text-sm font-semibold text-ink" role="status">
              Reading the document…
            </p>
            <p class="mt-1 text-sm text-muted">
              Looking for details that can change from one subcontract to the
              next.
            </p>
          </div>
        </div>

        <p
          class="font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted"
        >
          Original document
        </p>

        <div
          v-if="providerError"
          class="mt-4 rounded-md border border-danger-ink/20 bg-danger-soft px-4 py-3 text-sm text-danger-ink"
          role="alert"
        >
          {{ providerError }}
        </div>

        <FileDropzone
          class="mt-4"
          :file-name="fileName"
          :opening="openingFile"
          :disabled="formLocked"
          @select="onFileSelect"
        />

        <TextField
          id="template-title"
          v-model="title"
          label="Template title"
          placeholder="For example, Northgate subcontract"
          :invalid="titleError"
          :disabled="formLocked"
        />
        <p
          v-if="titleError"
          id="form-error"
          class="mt-1 text-sm text-danger-ink"
          role="alert"
        >
          Give this template a title to continue.
        </p>

        <TextField
          id="template-category"
          v-model="category"
          label="Category"
          optional
          placeholder="For example, Schools"
          :disabled="formLocked"
        />

        <ButtonPrimary
          :loading="loading"
          :disabled="formLocked && !loading"
          @click="readDocument"
        >
          <span>{{
            loading ? 'Reading the document…' : 'Read my document'
          }}</span>
          <IconArrow v-if="!loading" />
        </ButtonPrimary>
      </article>

      <DocumentPreview :file="selectedFile" />
    </div>
  </main>
</template>
