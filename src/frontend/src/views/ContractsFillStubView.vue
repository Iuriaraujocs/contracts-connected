<script setup lang="ts">
import { useRouter } from 'vue-router'
import ButtonText from '../components/ButtonText.vue'
import StepCounter from '../components/StepCounter.vue'

const router = useRouter()

function goBack() {
  void router.push({ name: 'contracts-new' })
}
</script>

<template>
  <main class="mx-auto max-w-lg py-12 text-center">
    <StepCounter eyebrow="Fill" :step="2" :total="3" />
    <h1 class="font-display text-2xl font-semibold text-ink">Coming soon</h1>
    <p class="mt-3 text-sm text-muted">
      Filling subcontract fields from a template arrives in a later release.
    </p>
    <ButtonText class="mt-6 w-full" @click="goBack">Back to template list</ButtonText>
  </main>
</template>