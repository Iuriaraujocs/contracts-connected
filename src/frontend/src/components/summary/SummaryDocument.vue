<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import 'superdoc/style.css'
import { useSuperDocView } from '../../composables/useSuperDocView.js'
import type {
  AdditionalField,
  DraftSuggestion,
  FieldDecision,
  SuggestionId,
} from '../../drafts/useTemplateDraft.js'
import {
  decorateSummarySnippets,
  REVIEW_MARK_SELECTOR,
} from '../../lib/review/decorate-snippets.js'
import type { OccurrenceCounts } from '../../lib/review/occurrence-count.js'
import { normalizeSnippet } from '../../lib/review/normalize-snippet.js'
import { snippetSearchPattern } from '../../lib/snippet-pattern.js'

const props = defineProps<{
  file: File
  suggestions: DraftSuggestion[]
  decisions: Record<SuggestionId, FieldDecision>
  extras: AdditionalField[]
}>()

const emit = defineEmits<{
  'selection-ready': [payload: { snippet: string; sourceValue: string }]
}>()

const {
  host,
  loading,
  mountWhenReady,
  teardown,
  getPreviewDocument,
  observeContent,
  withoutObservingContent,
} = useSuperDocView()
let decorateTimer: ReturnType<typeof setTimeout> | undefined
let selectionTimer: ReturnType<typeof setTimeout> | undefined

type PreviewDocument = NonNullable<ReturnType<typeof getPreviewDocument>>

type StoryIn =
  | { kind: 'story'; storyType: 'body' }
  | { kind: 'story'; storyType: 'headerFooterPart'; refId: string }

async function countMatches(
  doc: PreviewDocument,
  story: StoryIn,
  pattern: string,
): Promise<number> {
  const result = await doc.query.match({
    in: story,
    select: {
      type: 'text',
      pattern,
      mode: 'regex',
      caseSensitive: false,
    },
  })
  return result.items.length
}

/**
 * Counts occurrences per part, with the same definition the Document Service
 * uses. A snippet without a usable pattern has no occurrence.
 */
async function countOccurrences(
  snippets: string[],
): Promise<Map<string, OccurrenceCounts>> {
  const counts = new Map<string, OccurrenceCounts>()
  const doc = getPreviewDocument()
  if (!doc) {
    return counts
  }

  const parts = await doc.headerFooters.parts.list({})
  const headerStories: StoryIn[] = parts.items
    .filter((part) => part.kind === 'header')
    .map((part): StoryIn => ({
      kind: 'story',
      storyType: 'headerFooterPart',
      refId: part.refId,
    }))
  const footerStories: StoryIn[] = parts.items
    .filter((part) => part.kind === 'footer')
    .map((part): StoryIn => ({
      kind: 'story',
      storyType: 'headerFooterPart',
      refId: part.refId,
    }))

  for (const snippet of new Set(snippets)) {
    const pattern = snippetSearchPattern(snippet)
    if (!pattern) {
      counts.set(snippet, {
        bodyOccurrences: 0,
        headerOccurrences: 0,
        footerOccurrences: 0,
      })
      continue
    }

    const bodyOccurrences = await countMatches(
      doc,
      { kind: 'story', storyType: 'body' },
      pattern,
    )
    let headerOccurrences = 0
    for (const story of headerStories) {
      headerOccurrences += await countMatches(doc, story, pattern)
    }
    let footerOccurrences = 0
    for (const story of footerStories) {
      footerOccurrences += await countMatches(doc, story, pattern)
    }

    counts.set(snippet, {
      bodyOccurrences,
      headerOccurrences,
      footerOccurrences,
    })
  }

  return counts
}

defineExpose({ countOccurrences })

function selectionTouchesMark(range: Range): boolean {
  const node = range.commonAncestorContainer
  const element =
    node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
  return Boolean(element?.closest(REVIEW_MARK_SELECTOR))
}

function runDecorate() {
  const root = host.value
  if (!root) {
    return
  }
  withoutObservingContent(() => {
    decorateSummarySnippets(
      root,
      props.suggestions.map((item) => ({ id: item.id, snippet: item.snippet })),
      props.decisions,
      props.extras.map((item) => ({ id: item.id, snippet: item.snippet })),
    )
  })
}

function scheduleDecorate() {
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
  decorateTimer = setTimeout(runDecorate, 80)
}

function onSelectionChange() {
  if (selectionTimer) {
    clearTimeout(selectionTimer)
  }
  selectionTimer = setTimeout(() => {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      return
    }
    const range = selection.getRangeAt(0)
    if (!host.value?.contains(range.commonAncestorContainer)) {
      return
    }
    if (selectionTouchesMark(range)) {
      return
    }
    const raw = selection.toString()
    const snippet = normalizeSnippet(raw)
    if (snippet.length < 2) {
      return
    }
    emit('selection-ready', { snippet: raw.trim(), sourceValue: raw.trim() })
    selection.removeAllRanges()
  }, 300)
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
  () => [props.suggestions, props.decisions, props.extras] as const,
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

onMounted(() => {
  document.addEventListener('selectionchange', onSelectionChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', onSelectionChange)
  if (decorateTimer) {
    clearTimeout(decorateTimer)
  }
  if (selectionTimer) {
    clearTimeout(selectionTimer)
  }
  teardown()
})
</script>

<template>
  <div class="relative">
    <div
      v-if="loading"
      class="absolute inset-0 z-10 grid min-h-[320px] place-items-center rounded-lg bg-paper/90"
    >
      <p class="text-sm font-semibold text-ink" role="status">
        Opening preview…
      </p>
    </div>
    <div
      ref="host"
      class="min-h-[420px] max-h-[70vh] overflow-auto p-6 font-doc shadow-[var(--shadow-page)]"
    />
  </div>
</template>
