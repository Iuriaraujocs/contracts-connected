<script setup lang="ts">
import ButtonPrimary from '../ButtonPrimary.vue'
import ButtonSecondary from '../ButtonSecondary.vue'
import Callout from '../Callout.vue'
import IconArrow from '../icons/IconArrow.vue'
import TextField from '../TextField.vue'
import SummaryCounters from './SummaryCounters.vue'

defineProps<{
  variableCount: number
  fixedCount: number
  additionalCount: number
  saveDisabled: boolean
  saving: boolean
  summaryError: 'title' | 'title-taken' | 'none'
  showSaveWarning: boolean
  showStandInInfo: boolean
}>()

const emit = defineEmits<{
  'update:title': [value: string]
  'update:category': [value: string]
  'review-again': []
  save: []
}>()

const titleModel = defineModel<string>('title', { required: true })
const categoryModel = defineModel<string>('category', { required: true })
</script>

<template>
  <section class="rounded-lg border border-line bg-surface p-6">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted">
      Review summary
    </p>
    <h2 class="mt-2 font-display text-2xl font-semibold text-ink">All reviewed.</h2>
    <p class="mt-2 text-sm text-muted">
      Check the counts, adjust the title, or click a passage to add another blank.
      Use Review again if you need to change an earlier yes or no.
    </p>

    <Callout
      v-if="summaryError === 'title-taken'"
      class="mt-4"
      variant="danger"
      role="alert"
    >
      You already saved a template with this title. Change the title. Everything you
      decided stays.
    </Callout>
    <Callout
      v-else-if="summaryError === 'title'"
      class="mt-4"
      variant="danger"
      role="alert"
    >
      Give this template a title to continue.
    </Callout>
    <Callout
      v-else-if="showSaveWarning"
      class="mt-4"
      variant="warning"
      role="alert"
    >
      Save stays off until at least one detail is set to change. Say yes to one, or click
      a passage and add a blank.
    </Callout>
    <Callout v-else-if="showStandInInfo" class="mt-4" variant="info">
      This preview used sample suggestions. Your file is unchanged until you save.
    </Callout>

    <TextField
      id="summary-template-title"
      v-model="titleModel"
      class="mt-4"
      label="Template title"
      :invalid="summaryError === 'title' || summaryError === 'title-taken'"
    />
    <TextField
      id="summary-template-category"
      v-model="categoryModel"
      class="mt-3"
      label="Category (optional)"
      optional
    />

    <SummaryCounters
      :variable-count="variableCount"
      :fixed-count="fixedCount"
      :additional-count="additionalCount"
    />

    <p class="mt-4 text-xs text-muted">
      Click a passage in the document to add a blank. There is no type to choose.
    </p>

    <ButtonSecondary class="mt-4!" @click="emit('review-again')">
      Review again
    </ButtonSecondary>
    <ButtonPrimary
      class="mt-2!"
      :disabled="saveDisabled"
      :loading="saving"
      :aria-disabled="saveDisabled ? 'true' : undefined"
      @click="emit('save')"
    >
      Save my template
      <IconArrow class="h-4 w-4" />
    </ButtonPrimary>
  </section>
</template>