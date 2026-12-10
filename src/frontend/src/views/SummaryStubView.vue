<script setup lang="ts">
import StepCounter from '../components/StepCounter.vue'
</script>

<template>
  <main class="flow-column py-6">
    <StepCounter eyebrow="New template" :step="3" :total="4" />
    <article class="rounded-2xl border border-line bg-paper px-6 py-8 shadow-card">
      <h1 class="font-serif text-xl text-ink">Summary (US 0015)</h1>
      <p class="mt-2 text-sm text-muted">Placeholder for the summary step.</p>
    </article>
  </main>
</template>