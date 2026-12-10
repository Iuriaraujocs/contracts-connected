<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const statusPhrases = [
  'Reading the document…',
  'Looking for what can change…',
  'Getting your review ready…',
] as const

const phraseIndex = ref(0)
const progress = ref(8)

let phraseTimer: ReturnType<typeof setInterval> | undefined
let progressTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  phraseTimer = setInterval(() => {
    phraseIndex.value = Math.min(
      phraseIndex.value + 1,
      statusPhrases.length - 1,
    )
  }, 1200)

  progressTimer = setInterval(() => {
    if (progress.value < 90) {
      progress.value += 4
    }
  }, 350)
})

onBeforeUnmount(() => {
  if (phraseTimer !== undefined) {
    clearInterval(phraseTimer)
  }
  if (progressTimer !== undefined) {
    clearInterval(progressTimer)
  }
})

function finishProgress(): void {
  progress.value = 100
}

defineExpose({ finishProgress })
</script>

<template>
  <article
    class="rounded-2xl border border-line bg-paper px-6 py-10 text-center shadow-card md:px-12"
  >
    <div
      class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[var(--color-primary-soft)] text-action"
    >
      <div class="file-spin h-8 w-8 border-[2.5px] mb-0" aria-hidden="true" />
    </div>
    <h1 class="font-serif text-xl text-ink">We're getting to know your document.</h1>
    <p class="mx-auto mt-2 max-w-md text-sm text-muted">
      Looking for details that can change from one subcontract to the next. This takes
      a moment.
    </p>
    <div
      class="mx-auto mt-8 h-2 max-w-sm overflow-hidden rounded-full bg-line"
      role="progressbar"
      :aria-valuenow="progress"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="h-full rounded-full bg-action transition-[width] duration-300 ease-out"
        :style="{ width: `${progress}%` }"
      />
    </div>
    <p class="mt-3 text-sm font-semibold text-ink" role="status">
      {{ statusPhrases[phraseIndex] }}
    </p>
  </article>
</template>