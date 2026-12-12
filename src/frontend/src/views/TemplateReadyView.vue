<script setup lang="ts">
import { computed, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ButtonPrimary from '../components/ButtonPrimary.vue'
import ButtonText from '../components/ButtonText.vue'
import StepCounter from '../components/StepCounter.vue'
import IconCheck from '../components/icons/IconCheck.vue'
import {
  getLastSavedTemplate,
  startFreshUploadDraft,
  type AnalysisProvider,
} from '../drafts/useTemplateDraft.js'
import { analysisProviderKey } from '../injection-keys.js'

const router = useRouter()
const analysisProvider = inject(analysisProviderKey)

const saved = computed(() => getLastSavedTemplate())

const categoryLine = computed(() => {
  if (!saved.value?.category) {
    return null
  }
  return saved.value.category
})

onMounted(() => {
  if (!saved.value) {
    void router.replace({ name: 'templates-new' })
  }
})

function createSubcontract() {
  void router.push({ name: 'contracts-new' })
}

function setupAnother() {
  const provider = (analysisProvider?.value ?? 'demo') as AnalysisProvider
  startFreshUploadDraft(provider)
  void router.push({ name: 'templates-new' })
}
</script>

<template>
  <main v-if="saved" class="finish-column mx-auto max-w-2xl py-12 text-center">
    <StepCounter eyebrow="Ready" :step="4" :total="4" />
    <div
      class="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success-ink"
      aria-hidden="true"
    >
      <IconCheck class="h-8 w-8" />
    </div>
    <h1 class="mt-6 font-display text-3xl font-semibold text-ink">
      Your template is ready.
    </h1>
    <p class="mt-3 text-muted">
      Use it on your next subcontract. Clauses you kept as written stay in the
      document.
    </p>
    <div
      class="mt-6 flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm"
    >
      <span>
        {{ saved.title }}
        <span v-if="categoryLine"> · {{ categoryLine }}</span>
      </span>
      <strong
        class="rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-ink"
      >
        Saved
      </strong>
    </div>
    <ButtonPrimary class="mt-8" @click="createSubcontract">
      Create a subcontract with this template
    </ButtonPrimary>
    <ButtonText class="mt-4 w-full" @click="setupAnother">
      Set up another template
    </ButtonText>
  </main>
</template>