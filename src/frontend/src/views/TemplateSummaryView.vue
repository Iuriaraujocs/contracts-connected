<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { confirmTemplate, type TemplatesApiError } from '../api/templates.js'
import SummaryDocument from '../components/summary/SummaryDocument.vue'
import SummaryDocumentShell from '../components/summary/SummaryDocumentShell.vue'
import SummaryPanel from '../components/summary/SummaryPanel.vue'
import AdditionalBlankDialog from '../components/summary/AdditionalBlankDialog.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'
import {
  addOrUpdateExtra,
  clearDraftAfterSave,
  countFixedDecisions,
  getTemplateDraft,
  goReviewAgain,
  setLastSavedTemplate,
  setSummaryCategory,
  setSummaryError,
  setSummaryTitle,
  variableCount,
  type TemplateDraft,
} from '../drafts/useTemplateDraft.js'
import { analysisProviderKey } from '../injection-keys.js'
import type { OccurrenceCounts } from '../lib/review/occurrence-count.js'
import { buildMergeFields } from '../lib/summary/build-merge-fields.js'

const router = useRouter()
const provider = inject(analysisProviderKey)
if (!provider) {
  throw new Error('analysisProvider is not provided')
}
const providerName = provider.value

const draftSnapshot = ref(getTemplateDraft())
const saving = ref(false)
const dialogOpen = ref(false)
const dialogPassage = ref('')
const dialogSource = ref('')
const summaryDocumentRef = ref<InstanceType<typeof SummaryDocument> | null>(
  null,
)

const draft = computed(() => draftSnapshot.value)

const variableTotal = computed(() =>
  draft.value ? variableCount(draft.value) : 0,
)
const fixedTotal = computed(() =>
  draft.value ? countFixedDecisions(draft.value.decisions) : 0,
)
const additionalTotal = computed(() => draft.value?.extras.length ?? 0)

const titleModel = computed({
  get: () => draft.value?.title ?? '',
  set: (value: string) => {
    setSummaryTitle(value)
    draftSnapshot.value = getTemplateDraft()
  },
})

const categoryModel = computed({
  get: () => draft.value?.category ?? '',
  set: (value: string) => {
    setSummaryCategory(value)
    draftSnapshot.value = getTemplateDraft()
  },
})

function refreshDraft() {
  draftSnapshot.value = getTemplateDraft()
}

function variableSnippets(draft: TemplateDraft): string[] {
  const snippets: string[] = []
  for (const suggestion of draft.suggestions) {
    if (draft.decisions[suggestion.id]?.status === 'variable') {
      snippets.push(suggestion.snippet)
    }
  }
  for (const extra of draft.extras) {
    snippets.push(extra.snippet)
  }
  return snippets
}

function onSelectionReady(payload: { snippet: string; sourceValue: string }) {
  dialogPassage.value = payload.snippet
  dialogSource.value = payload.sourceValue
  dialogOpen.value = true
}

function onDialogConfirm(payload: { name: string; description: string }) {
  addOrUpdateExtra({
    snippet: dialogPassage.value,
    name: payload.name,
    description: payload.description,
    sourceValue: dialogSource.value,
  })
  dialogOpen.value = false
  refreshDraft()
}

function onReviewAgain() {
  goReviewAgain()
  refreshDraft()
  void router.push({ name: 'templates-review' })
}

async function onSave() {
  if (!draft.value || variableTotal.value === 0 || saving.value) {
    return
  }
  if (!draft.value.title.trim()) {
    setSummaryError('title')
    refreshDraft()
    return
  }

  saving.value = true
  setSummaryError('none')
  refreshDraft()

  const counter = summaryDocumentRef.value
  if (!counter || typeof counter.countOccurrences !== 'function') {
    saving.value = false
    return
  }

  try {
    const snippets = variableSnippets(draft.value)
    const counts = await counter.countOccurrences(snippets)
    if (snippets.some((snippet) => !counts.has(snippet))) {
      saving.value = false
      return
    }
    const lookup = (snippet: string): OccurrenceCounts => {
      const occurrence = counts.get(snippet)
      if (!occurrence) {
        throw new Error('Occurrence count is missing for the snippet.')
      }
      return occurrence
    }

    const mergeFields = buildMergeFields(draft.value, lookup)

    const result = await confirmTemplate(draft.value.file, {
      title: draft.value.title.trim(),
      category: draft.value.category,
      mergeFields,
    })
    setLastSavedTemplate({
      id: result.id,
      title: result.title,
      category: result.category,
    })
    clearDraftAfterSave()
    await router.push({ name: 'templates-ready' })
  } catch (error) {
    const body = error as TemplatesApiError
    if (body.error?.code === 'title_taken') {
      setSummaryError('title-taken')
      refreshDraft()
    }
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  refreshDraft()
})
</script>

<template>
  <main v-if="draft" class="py-6">
    <div class="flow-column max-w-none!">
      <StepCounter eyebrow="Summary" :step="3" :total="4" />
      <StepIntro
        title="You're almost done."
        subtitle="Review the counts, adjust the title, or click a passage to add a blank."
      />
    </div>

    <div class="review-workspace mt-8 w-full">
      <div class="review-document-col min-w-0">
        <SummaryDocumentShell :file-name="draft.fileName">
          <div class="summary-document-host">
            <SummaryDocument
              ref="summaryDocumentRef"
              :file="draft.file"
              :suggestions="draft.suggestions"
              :decisions="draft.decisions"
              :extras="draft.extras"
              @selection-ready="onSelectionReady"
            />
          </div>
        </SummaryDocumentShell>
      </div>

      <div class="review-panel-col">
        <SummaryPanel
          v-model:title="titleModel"
          v-model:category="categoryModel"
          :variable-count="variableTotal"
          :fixed-count="fixedTotal"
          :additional-count="additionalTotal"
          :save-disabled="variableTotal === 0"
          :saving="saving"
          :summary-error="draft.summaryError"
          :show-save-warning="variableTotal === 0"
          :show-stand-in-info="draft.standIn && draft.suggestions.length === 0"
          @review-again="onReviewAgain"
          @save="onSave"
        />
      </div>
    </div>

    <AdditionalBlankDialog
      :open="dialogOpen"
      :passage="dialogPassage"
      :provider="providerName"
      @close="dialogOpen = false"
      @confirm="onDialogConfirm"
    />
  </main>
</template>
