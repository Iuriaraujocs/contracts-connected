<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ButtonPrimary from '../components/ButtonPrimary.vue'
import ButtonText from '../components/ButtonText.vue'
import FillFormCard from '../components/generation/FillFormCard.vue'
import FillFieldGrid from '../components/generation/FillFieldGrid.vue'
import LeaveGenerationModal from '../components/generation/LeaveGenerationModal.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'
import {
  clearGeneration,
  dirtyGeneration,
  generationSession,
  markVisitedReview,
  setGenerationValue,
} from '../generation/useGenerationSession.js'

const router = useRouter()
const leaveOpen = ref(false)

const session = generationSession

const values = computed(() => session.value?.values ?? {})

function onFieldUpdate(name: string, value: string) {
  setGenerationValue(name, value)
}

function goReview() {
  markVisitedReview()
  void router.push({ name: 'contracts-new-review' })
}

function goTemplates() {
  if (dirtyGeneration()) {
    leaveOpen.value = true
    return
  }
  clearGeneration()
  void router.push({ name: 'contracts-new' })
}

function confirmLeave() {
  leaveOpen.value = false
  clearGeneration()
  void router.push({ name: 'contracts-new' })
}
</script>

<template>
  <main v-if="session" class="py-6">
    <div class="flow-column max-w-none!">
      <StepCounter eyebrow="Fill in" :step="2" :total="3" />
      <StepIntro
        title="Let's fill in this subcontract."
        subtitle="Values start from your source subcontract file. Change only what this job needs."
      />
    </div>

    <FillFormCard class="mt-8">
      <FillFieldGrid
        :merge-fields="session.mergeFields"
        :values="values"
        @update:value="onFieldUpdate"
      />
      <ButtonPrimary class="mt-8!" @click="goReview">
        See my subcontract →
      </ButtonPrimary>
    </FillFormCard>

    <ButtonText class="mt-6 w-full text-center" @click="goTemplates">
      Back to templates
    </ButtonText>

    <LeaveGenerationModal
      :open="leaveOpen"
      @close="leaveOpen = false"
      @confirm="confirmLeave"
    />
  </main>
</template>