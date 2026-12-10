<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  analyzeTemplate,
  type AnalyzeApiError,
} from '../api/templates.js'
import {
  beginReading,
  getTemplateDraft,
  setFailed,
  setSuccess,
  type AnalysisProvider,
} from '../drafts/useTemplateDraft.js'
import { analysisProviderKey } from '../injection-keys.js'
import AnalysisFailed from '../components/AnalysisFailed.vue'
import AnalysisWait from '../components/AnalysisWait.vue'
import StepCounter from '../components/StepCounter.vue'

const analysisProvider = inject(analysisProviderKey)
if (!analysisProvider) {
  throw new Error('analysisProvider is not provided')
}

const router = useRouter()
const waitRef = ref<InstanceType<typeof AnalysisWait> | null>(null)
const analyzing = ref(false)

let abortController: AbortController | null = null

const draft = computed(() => getTemplateDraft())

function providerLabel(value: string): string {
  if (value === 'groq') {
    return 'Groq'
  }
  if (value === 'gemini') {
    return 'Gemini'
  }
  return 'Demo'
}

function failureMessageForAnalyzeError(
  provider: AnalysisProvider,
  code: string | undefined,
  serverMessage: string | undefined,
): string {
  const detail = serverMessage?.trim()

  if (code === 'file_unreadable') {
    return (
      detail ||
      "We couldn't open that file, so nothing was saved. Your title and category are still here. Choose a Word subcontract and try again."
    )
  }

  if (
    code === 'provider_unavailable' &&
    (provider === 'gemini' || provider === 'groq')
  ) {
    const reason = detail ? ` Reason: ${detail}` : ''
    return `${providerLabel(provider)} couldn't read your file.${reason} Your title, category, and file are still here. Choose another option in the corner (for example Demo) and read the file again.`
  }

  if (detail) {
    return `${detail} Your title, category, and file are still here. Read the file again.`
  }

  return "We didn't get a reading back. Your title, category, and file are still here. Read the file again."
}

function routeAfterSuccess() {
  const current = getTemplateDraft()
  if (!current) {
    return
  }
  if (current.phase === 'summary') {
    void router.replace({ name: 'templates-summary' })
    return
  }
  void router.replace({ name: 'templates-review' })
}

async function runAnalysis(provider: AnalysisProvider) {
  const current = getTemplateDraft()
  if (!current || analyzing.value) {
    return
  }

  if (abortController) {
    abortController.abort()
  }
  abortController = new AbortController()
  const signal = abortController.signal
  const requestId = abortController

  analyzing.value = true
  beginReading(provider)

  try {
    const body = await analyzeTemplate(current.file, provider, signal)
    if (signal.aborted || abortController !== requestId) {
      return
    }
    setSuccess(body.suggestions, body.standIn ?? false)
    waitRef.value?.finishProgress()
    await new Promise((resolve) => setTimeout(resolve, 350))
    routeAfterSuccess()
  } catch (err) {
    if (signal.aborted || abortController !== requestId) {
      return
    }
    const apiErr = err as AnalyzeApiError
    const code = apiErr?.error?.code ?? 'network_error'
    const message = failureMessageForAnalyzeError(
      provider,
      code,
      apiErr?.error?.message,
    )
    setFailed({
      code,
      message,
      provider,
    })
    await router.replace({ name: 'templates-new' })
  } finally {
    if (abortController === requestId) {
      analyzing.value = false
    }
  }
}

onMounted(() => {
  const current = getTemplateDraft()
  if (!current) {
    void router.replace({ name: 'templates-new' })
    return
  }
  if (current.phase === 'review') {
    void router.replace({ name: 'templates-review' })
    return
  }
  if (current.phase === 'summary') {
    void router.replace({ name: 'templates-summary' })
    return
  }
  if (current.phase === 'failed') {
    void router.replace({ name: 'templates-new' })
    return
  }
  void runAnalysis(current.providerUsed)
})

onBeforeUnmount(() => {
  if (abortController) {
    abortController.abort()
    abortController = null
  }
})

function onRetry() {
  const provider = analysisProvider!.value as AnalysisProvider
  void runAnalysis(provider)
}

function onBack() {
  if (abortController) {
    abortController.abort()
    abortController = null
  }
  void router.push({ name: 'templates-new' })
}
</script>

<template>
  <main class="flow-column py-6">
    <div class="w-full">
      <StepCounter eyebrow="New template" :step="1" :total="4" />

      <AnalysisFailed
        v-if="draft?.phase === 'failed'"
        :title="draft.title"
        :category="draft.category"
        :file-name="draft.fileName"
        :provider-label="providerLabel(draft.providerUsed)"
        :provider-named-in-message="
          draft.failureCode === 'provider_unavailable'
        "
        @retry="onRetry"
        @back="onBack"
      />
      <AnalysisWait v-else ref="waitRef" />
    </div>
  </main>
</template>