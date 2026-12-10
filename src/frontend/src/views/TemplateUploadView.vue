<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { listTemplates } from '../api/templates.js'
import {
  getTemplateDraft,
  restoreHoldingFromFailed,
  setFromUpload,
  type AnalysisProvider,
} from '../drafts/useTemplateDraft.js'
import { analysisProviderKey } from '../injection-keys.js'
import ButtonPrimary from '../components/ButtonPrimary.vue'
import Callout from '../components/Callout.vue'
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

const router = useRouter()

const title = ref('')
const category = ref('')
const selectedFile = ref<File | null>(null)
const fileName = computed(() => selectedFile.value?.name ?? null)
const openingFile = ref(false)
const fileError = ref<string | null>(null)
const analysisError = ref<string | null>(null)
const titleError = ref(false)
const duplicateTitleWarning = ref(false)
const knownTitles = ref<string[]>([])

const FILE_OPEN_MS = 700

let fileOpenTimer: ReturnType<typeof setTimeout> | undefined

const formLocked = computed(() => openingFile.value)

function normalizeTitle(value: string): string {
  return value.trim().toLowerCase()
}

function refreshDuplicateWarning() {
  duplicateTitleWarning.value =
    title.value.trim().length > 0 &&
    knownTitles.value.includes(normalizeTitle(title.value))
}

async function loadKnownTitles() {
  try {
    const data = await listTemplates()
    knownTitles.value = data.templates.map((t) => normalizeTitle(t.title))
  } catch {
    knownTitles.value = []
  }
}

function restoreFromDraft() {
  const existing = getTemplateDraft()
  if (!existing) {
    return
  }
  title.value = existing.title
  category.value = existing.category
  selectedFile.value = existing.file
  if (existing.phase === 'failed' && existing.failureMessage) {
    if (existing.failureCode === 'file_unreadable') {
      fileError.value = existing.failureMessage
    } else {
      analysisError.value = existing.failureMessage
    }
    restoreHoldingFromFailed()
  }
}

onMounted(async () => {
  restoreFromDraft()
  await loadKnownTitles()
  refreshDuplicateWarning()
})

watch(title, () => {
  titleError.value = false
  refreshDuplicateWarning()
})

onBeforeUnmount(() => {
  if (fileOpenTimer !== undefined) {
    clearTimeout(fileOpenTimer)
  }
})

function onFileSelect(file: File) {
  if (fileOpenTimer !== undefined) {
    clearTimeout(fileOpenTimer)
  }
  fileError.value = null
  analysisError.value = null
  openingFile.value = true
  selectedFile.value = null
  fileOpenTimer = setTimeout(() => {
    fileOpenTimer = undefined
    selectedFile.value = file
    openingFile.value = false
  }, FILE_OPEN_MS)
}

function onFileReject(message: string) {
  fileError.value = message
  selectedFile.value = null
  openingFile.value = false
  if (fileOpenTimer !== undefined) {
    clearTimeout(fileOpenTimer)
    fileOpenTimer = undefined
  }
}

async function readDocument() {
  titleError.value = false
  fileError.value = null
  analysisError.value = null

  if (!title.value.trim()) {
    titleError.value = true
    return
  }
  if (!selectedFile.value) {
    fileError.value = 'Choose a Word file to continue.'
    return
  }
  if (openingFile.value) {
    return
  }

  await loadKnownTitles()
  refreshDuplicateWarning()

  const providerChoice = analysisProvider!.value as AnalysisProvider
  setFromUpload({
    title: title.value.trim(),
    category: category.value,
    file: selectedFile.value,
    provider: providerChoice,
  })
  await router.push({ name: 'templates-analysis' })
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
        <p
          class="font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted"
        >
          Original document
        </p>

        <Callout
          v-if="duplicateTitleWarning"
          variant="warning"
          class="mt-4"
        >
          You already have a template with this title. Change it before you save.
        </Callout>

        <Callout v-if="analysisError" variant="danger" class="mt-4" role="alert">
          {{ analysisError }}
        </Callout>

        <Callout v-if="fileError" variant="danger" class="mt-4">
          {{ fileError }}
        </Callout>

        <FileDropzone
          class="mt-4"
          :file-name="fileName"
          :opening="openingFile"
          :disabled="formLocked"
          @select="onFileSelect"
          @reject="onFileReject"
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
          :disabled="formLocked"
          @click="readDocument"
        >
          <span>Read my document</span>
          <IconArrow />
        </ButtonPrimary>
      </article>

      <DocumentPreview :file="selectedFile" />
    </div>
  </main>
</template>