<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import StepCounter from '../components/StepCounter.vue'
import IconCheck from '../components/icons/IconCheck.vue'

const router = useRouter()
const secondsLeft = ref(10)

let timer: ReturnType<typeof setInterval> | undefined

function clearTimer() {
  if (timer !== undefined) {
    clearInterval(timer)
    timer = undefined
  }
}

function goNow() {
  clearTimer()
  void router.push({ name: 'templates-new' })
}

onMounted(() => {
  timer = setInterval(() => {
    secondsLeft.value -= 1
    if (secondsLeft.value <= 0) {
      clearTimer()
      void router.push({ name: 'templates-new' })
    }
  }, 1000)
})

onBeforeUnmount(() => {
  clearTimer()
})
</script>

<template>
  <main class="finish-column mx-auto max-w-2xl py-12 text-center">
    <StepCounter eyebrow="Done" :step="3" :total="3" />
    <div
      class="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success-ink"
      aria-hidden="true"
    >
      <IconCheck class="h-8 w-8" />
    </div>
    <h1 class="mt-6 font-display text-3xl font-semibold text-ink">
      Download complete.
    </h1>
    <p class="mt-3 text-muted">Downloaded. The file stays with you. We don't keep a list of subcontracts here.</p>
    <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
      <p class="text-base font-semibold text-ink" role="status">
        Returning to Set up a template in
        <span
          data-testid="seconds-left"
          class="inline-block min-w-8 rounded-full bg-success-soft px-2 py-0.5 text-center text-lg font-bold tabular-nums text-success-ink"
          >{{ secondsLeft }}</span
        >…
      </p>
      <button
        type="button"
        class="rounded-md bg-action px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        @click="goNow"
      >
        Go now
      </button>
    </div>
  </main>
</template>
