<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  getTemplateDocxBlob,
  type TemplatesApiError,
} from '../api/templates.js'
import ButtonPrimary from '../components/ButtonPrimary.vue'
import ButtonText from '../components/ButtonText.vue'
import Callout from '../components/Callout.vue'
import GenerationReviewViewer from '../components/generation/GenerationReviewViewer.vue'
import ReviewDocumentShell from '../components/generation/ReviewDocumentShell.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'
import {
  generationSession,
  markDownloaded,
} from '../generation/useGenerationSession.js'
import { emptyRequiredFields } from '../lib/generation/empty-required-fields.js'
import {
  downloadDocxFromSession,
  triggerBrowserDownload,
} from '../lib/generation/download-docx.js'

const router = useRouter()
const loadingDocx = ref(true)
const docxError = ref<string | null>(null)
const previewBlob = ref<Blob | null>(null)
const previewMarksOnly = ref(false)
const downloadLoading = ref(false)
const downloadError = ref<string | null>(null)
const navigatingToSuccess = ref(false)

const session = generationSession

const emptyFields = computed(() => {
  const current = session.value
  if (!current) {
    return []
  }
  return emptyRequiredFields(current.mergeFields, current.values)
})

const canDownload = computed(() => emptyFields.value.length === 0)

/**
 * The preview is the server-generated document, so its layout already
 * reflects the filled values. When generation is not possible (a required
 * field is empty, or the template cannot be processed), fall back to the
 * original blob and let the viewer render the values/labels over it, as
 * before — the download keeps surfacing the real error.
 */
onMounted(async () => {
  const current = session.value
  if (!current) {
    return
  }
  try {
    if (emptyFields.value.length === 0) {
      try {
        const generated = await downloadDocxFromSession(current)
        if (generated.ok) {
          previewBlob.value = generated.blob
          previewMarksOnly.value = true
          return
        }
      } catch {
        // Fall through to the original-template preview below.
      }
    }
    previewBlob.value = await getTemplateDocxBlob(current.templateId)
    previewMarksOnly.value = false
  } catch {
    docxError.value = 'The template file could not be loaded for preview.'
  } finally {
    loadingDocx.value = false
  }
})

function goFill() {
  void router.push({ name: 'contracts-new-fill' })
}

async function onDownload() {
  const current = session.value
  if (!current || !canDownload.value) {
    return
  }
  downloadLoading.value = true
  downloadError.value = null
  try {
    const result = await downloadDocxFromSession(current)
    if (!result.ok) {
      const err = result.error as TemplatesApiError
      if (err.error?.code === 'empty_field') {
        downloadError.value =
          'A required field is still empty. Go back and complete the form.'
      } else if (err.error?.code === 'not_found') {
        downloadError.value = 'This template is no longer available.'
        void router.push({ name: 'contracts-new' })
      } else {
        downloadError.value =
          err.error?.message ?? 'Download failed. Try again.'
      }
      return
    }
    triggerBrowserDownload(result.blob, result.filename)
    navigatingToSuccess.value = true
    markDownloaded()
    const navigationFailure = await router.push({
      name: 'contracts-success',
    })
    if (navigationFailure) {
      navigatingToSuccess.value = false
    }
  } finally {
    downloadLoading.value = false
  }
}
</script>

<template>
  <main v-if="session" class="py-6">
    <div class="flow-column max-w-none!">
      <StepCounter eyebrow="Check" :step="3" :total="3" />
      <StepIntro
        title="Check your subcontract."
        subtitle="Fixed language stays as in the template. Only the blanks you filled change."
      />
    </div>

    <Callout
      v-if="emptyFields.length > 0"
      id="check-error"
      class="mt-6"
      variant="danger"
      role="alert"
    >
      <p class="font-semibold">Some blanks are still empty:</p>
      <ul class="mt-2 list-inside list-disc">
        <li v-for="label in emptyFields" :key="label">{{ label }}</li>
      </ul>
      <p class="mt-2">
        Amount in words is filled from the contract amount — you do not type it.
      </p>
    </Callout>
    <p
      v-else
      class="mt-6 rounded-md bg-success-soft px-3 py-3 text-sm text-success-ink"
      role="status"
    >
      Every blank has a value. You can download the Word file.
    </p>

    <Callout
      v-if="session.downloaded && !navigatingToSuccess"
      class="mt-4"
      variant="success"
      role="status"
    >
      Downloaded. The file stays with you. We don't keep a list of subcontracts
      here.
    </Callout>

    <Callout v-if="downloadError" class="mt-4" variant="warning" role="alert">
      {{ downloadError }}
    </Callout>

    <ReviewDocumentShell class="mt-6" :title="session.title">
      <p
        v-if="loadingDocx"
        class="p-6 text-center text-sm text-muted"
        role="status"
      >
        Loading document…
      </p>
      <p v-else-if="docxError" class="p-6 text-sm text-danger-ink" role="alert">
        {{ docxError }}
      </p>
      <GenerationReviewViewer
        v-else-if="previewBlob"
        :docx-blob="previewBlob"
        :merge-fields="session.mergeFields"
        :values="session.values"
        :marks-only="previewMarksOnly"
      />
    </ReviewDocumentShell>

    <ButtonPrimary
      class="mt-6!"
      :disabled="!canDownload"
      :loading="downloadLoading"
      :aria-disabled="!canDownload ? 'true' : undefined"
      :aria-describedby="!canDownload ? 'check-error' : undefined"
      @click="onDownload"
    >
      Download Word file
    </ButtonPrimary>

    <ButtonText class="mt-4 w-full text-center" @click="goFill">
      Back and edit
    </ButtonText>
  </main>
</template>
