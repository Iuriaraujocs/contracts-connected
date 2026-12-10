<script setup lang="ts">
import { computed } from 'vue'
import { getTemplateDraft } from '../drafts/useTemplateDraft.js'
import Callout from '../components/Callout.vue'
import StepCounter from '../components/StepCounter.vue'

const draft = computed(() => getTemplateDraft())
</script>

<template>
  <main class="flow-column py-6">
    <StepCounter eyebrow="New template" :step="2" :total="4" />
    <article class="rounded-2xl border border-line bg-paper px-6 py-8 shadow-card">
      <h1 class="font-serif text-xl text-ink">Review suggestions (US 0014)</h1>
      <Callout v-if="draft?.standIn" variant="info" class="mt-4">
        This is a sample subcontract. The preview didn't open the words in your file.
      </Callout>
      <p class="mt-4 text-sm text-muted">
        {{ draft?.suggestions.length ?? 0 }} suggestion(s) loaded in the draft.
      </p>
    </article>
  </main>
</template>