<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  getTemplateDraft,
  goPrevField,
  goToSuggestion,
  recordDecision,
  type SuggestionId,
} from '../drafts/useTemplateDraft.js'
import ReviewDocument from '../components/review/ReviewDocument.vue'
import ReviewDocumentShell from '../components/review/ReviewDocumentShell.vue'
import ReviewLegend from '../components/review/ReviewLegend.vue'
import ReviewPanel from '../components/review/ReviewPanel.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'

const router = useRouter()
const draftSnapshot = ref(getTemplateDraft())

function refreshDraft() {
  draftSnapshot.value = getTemplateDraft()
}

const draft = computed(() => draftSnapshot.value)

const reviewIndex = computed(() => draft.value?.reviewIndex ?? 0)
const suggestions = computed(() => draft.value?.suggestions ?? [])
const total = computed(() => suggestions.value.length)
const current = computed(() => suggestions.value[reviewIndex.value] ?? null)

const uncertainName = ref('')
const uncertainDescription = ref('')
const highlightMiss = ref(false)

watch(
  current,
  (field) => {
    if (!field) {
      uncertainName.value = ''
      uncertainDescription.value = ''
      return
    }
    uncertainName.value = field.name
    uncertainDescription.value = field.description
    highlightMiss.value = false
  },
  { immediate: true },
)

const currentDecided = computed(() => {
  if (!draft.value || !current.value) {
    return false
  }
  return Boolean(draft.value.decisions[current.value.id])
})

function onHighlightMiss(ids: SuggestionId[]) {
  if (!current.value) {
    highlightMiss.value = false
    return
  }
  highlightMiss.value = ids.includes(current.value.id)
}

function onChoose(choice: 'variable' | 'fixed') {
  const result = recordDecision(choice, {
    name: uncertainName.value,
    description: uncertainDescription.value,
  })
  refreshDraft()
  if (!result.ok) {
    return
  }
  if (result.wentToSummary) {
    void router.push({ name: 'templates-summary' })
  }
}

function onGoto(id: SuggestionId) {
  goToSuggestion(id)
  refreshDraft()
}

function onPrevField() {
  goPrevField()
  refreshDraft()
}

function onBackUpload() {
  void router.push({ name: 'templates-new' })
}

onMounted(() => {
  refreshDraft()
})
</script>

<template>
  <main v-if="draft" class="py-6">
    <div class="flow-column max-w-none!">
      <StepCounter eyebrow="Review" :step="2" :total="4" />
      <StepIntro
        title="Let's review this together."
        subtitle="Marked phrases in your subcontract need a quick yes or no — one blank at a time."
      />
    </div>

    <div class="review-workspace mt-8 w-full">
      <div class="review-document-col min-w-0">
        <ReviewDocumentShell :file-name="draft.fileName">
          <ReviewDocument
            :file="draft.file"
            :suggestions="suggestions"
            :decisions="draft.decisions"
            :review-index="reviewIndex"
            @goto-suggestion="onGoto"
            @highlight-miss="onHighlightMiss"
          />
          <ReviewLegend class="border-t border-line px-4 py-4" />
        </ReviewDocumentShell>
      </div>

      <div class="review-panel-col">
        <ReviewPanel
          :suggestion="current"
          :index="reviewIndex"
          :total="total"
          :stand-in="draft.standIn"
          :review-note="draft.reviewNote"
          :highlight-miss="highlightMiss"
          :uncertain-name="uncertainName"
          :uncertain-description="uncertainDescription"
          :current-decided="currentDecided"
          @update:uncertain-name="(value) => (uncertainName = value)"
          @update:uncertain-description="
            (value) => (uncertainDescription = value)
          "
          @choose="onChoose"
          @prev-field="onPrevField"
          @back-upload="onBackUpload"
        />
      </div>
    </div>
  </main>
</template>
