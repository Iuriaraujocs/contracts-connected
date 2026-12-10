<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import 'superdoc/style.css'
import { useSuperDocView } from '../../composables/useSuperDocView.js'
import type {
  DraftSuggestion,
  FieldDecision,
  SuggestionId,
} from '../../drafts/useTemplateDraft.js'
import { decorateSnippets } from '../../lib/review/decorate-snippets.js'

const props = defineProps<{
  file: File
  suggestions: DraftSuggestion[]
  decisions: Record<SuggestionId, FieldDecision>
  reviewIndex: number
}>()

const emit = defineEmits<{
  'goto-suggestion': [id: SuggestionId]
  'highlight-miss': [ids: SuggestionId[]]
}>()

const {
  host,
  loading,
  mountWhenReady,
  teardown,
  observeContent,
  withoutObservingContent,
} = useSuperDocView()
const shellRef = ref<HTMLElement | null>(null)
let decorateTimer: ReturnType<typeof setTimeout> | undefined

function runDecorate() {
  const root = host.value
  if (!root) {
    return
  }
  withoutObservingContent(() => {
    const result = decorateSnippets(
      root,
      props.suggestions.map((item) => ({ id: item.id, snippet: item.snippet })),
      props.decisions,
      props.reviewIndex,
      (id) => emit('goto-suggestion', id),
    )
    emit('highlight-miss', [...result.highlightMiss])
  })
}

function scheduleDecorate() {
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
  decorateTimer = setTimeout(() => {
    runDecorate()
  }, 80)
}

watch(
  () => props.file,
  async (file) => {
    if (file) {
      await mountWhenReady(file)
      observeContent(scheduleDecorate)
      scheduleDecorate()
    }
  },
  { immediate: true },
)

watch(
  () => [props.suggestions, props.decisions, props.reviewIndex] as const,
  () => {
    if (!loading.value && host.value) {
      scheduleDecorate()
    }
  },
  { deep: true },
)

watch(loading, (value) => {
  if (!value) {
    scheduleDecorate()
  }
})

onBeforeUnmount(() => {
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
  teardown()
})
</script>

<template>
  <div ref="shellRef" class="relative">
    <div
      v-if="loading"
      class="absolute inset-0 z-10 grid min-h-[320px] place-items-center rounded-lg bg-paper/90"
    >
      <div class="text-center">
        <div class="file-spin" aria-hidden="true" />
        <p class="text-sm font-semibold text-ink" role="status">Opening preview…</p>
      </div>
    </div>
    <div
      ref="host"
      class="min-h-[420px] max-h-[70vh] overflow-auto p-6 font-doc shadow-[var(--shadow-page)]"
    />
  </div>
</template>