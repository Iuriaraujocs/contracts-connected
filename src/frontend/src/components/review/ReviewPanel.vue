<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { DraftSuggestion } from '../../drafts/useTemplateDraft.js'
import ButtonText from '../ButtonText.vue'
import Callout from '../Callout.vue'
import TextArea from '../TextArea.vue'
import TextField from '../TextField.vue'
import ChoiceButton from './ChoiceButton.vue'
import DecisionCounter from './DecisionCounter.vue'
import IconPrevBlank from './IconPrevBlank.vue'
import ProgressTrack from './ProgressTrack.vue'
import ReviewFootnote from './ReviewFootnote.vue'

const props = defineProps<{
  suggestion: DraftSuggestion | null
  index: number
  total: number
  standIn: boolean
  reviewNote: string | null
  highlightMiss: boolean
  uncertainName: string
  uncertainDescription: string
  currentDecided: boolean
}>()

const emit = defineEmits<{
  choose: [choice: 'variable' | 'fixed']
  'prev-field': []
  'back-upload': []
  'update:uncertainName': [value: string]
  'update:uncertainDescription': [value: string]
}>()

const uncertainNameModel = computed({
  get: () => props.uncertainName,
  set: (value: string) => emit('update:uncertainName', value),
})

const uncertainDescriptionModel = computed({
  get: () => props.uncertainDescription,
  set: (value: string) => emit('update:uncertainDescription', value),
})

const title = computed(() => {
  if (!props.suggestion) {
    return ''
  }
  if (props.suggestion.uncertainName) {
    return 'We need your help with this one.'
  }
  return props.suggestion.name
})

const nameInvalid = ref(false)
const descriptionInvalid = ref(false)

watch(
  () => props.reviewNote,
  async (note) => {
    if (!note) {
      nameInvalid.value = false
      descriptionInvalid.value = false
      return
    }
    await nextTick()
    if (!props.suggestion?.uncertainName) {
      return
    }
    if (!props.uncertainName.trim()) {
      nameInvalid.value = true
      document.getElementById('suggest-name')?.focus()
      return
    }
    if (!props.uncertainDescription.trim()) {
      descriptionInvalid.value = true
      document.getElementById('suggest-desc')?.focus()
    }
  },
)

function onChoose(choice: 'variable' | 'fixed') {
  emit('choose', choice)
}
</script>

<template>
  <aside
    class="rounded-2xl border border-line bg-paper p-6 shadow-card"
    aria-label="Review panel"
  >
    <p class="font-mono text-[11px] uppercase tracking-[0.05em] text-muted">
      Review together
    </p>

    <Callout v-if="standIn" variant="info" class="mt-4">
      This is a sample subcontract. The preview didn't open the words in your
      file.
    </Callout>

    <Callout v-if="highlightMiss" variant="warning" class="mt-4">
      We couldn't highlight this phrase in the preview. Use the text below to
      decide.
    </Callout>

    <DecisionCounter
      class="mt-4"
      :index="index"
      :total="total"
      :decided="currentDecided"
    />
    <ProgressTrack class="mt-2" :index="index" :total="total" />

    <h2 class="mt-6 font-serif text-xl text-ink [overflow-wrap:anywhere]">
      {{ title }}
    </h2>

    <p class="mt-3 text-sm text-muted">
      Look at the marked phrase in your subcontract, then answer below.
    </p>

    <div class="mt-3 rounded-md border border-line bg-[var(--color-primary-soft)] px-3 py-2">
      <p class="text-xs font-bold uppercase tracking-wide text-muted">
        Phrase in the document
      </p>
      <p class="mt-1 text-sm text-ink">{{ suggestion?.snippet }}</p>
    </div>

    <template v-if="suggestion?.uncertainName">
      <Callout variant="info" class="mt-4">
        Suggested name and description — edit them if you need to.
      </Callout>
      <TextField
        id="suggest-name"
        v-model="uncertainNameModel"
        label="Suggested name"
        :invalid="nameInvalid"
      />
      <TextArea
        id="suggest-desc"
        v-model="uncertainDescriptionModel"
        label="Suggested description"
        :invalid="descriptionInvalid"
      />
    </template>

    <p class="mt-6 text-sm font-bold text-ink">
      Does this change from one subcontract to the next?
    </p>

    <div
      v-if="reviewNote"
      class="mt-3 rounded-md border border-danger-ink/20 bg-danger-soft px-3 py-2 text-sm text-danger-ink"
      role="alert"
    >
      {{ reviewNote }}
    </div>

    <ChoiceButton
      label="Yes, this changes"
      :helper="
        suggestion?.description
          ? `${suggestion.description} You'll fill this in on each new subcontract.`
          : 'You\'ll fill this in on each new subcontract.'
      "
      @click="onChoose('variable')"
    >
      <template #icon>
        <span aria-hidden="true">↻</span>
      </template>
    </ChoiceButton>

    <ChoiceButton
      label="No, keep it as written"
      helper="This stays the same on every subcontract made from this template."
      @click="onChoose('fixed')"
    >
      <template #icon>
        <span aria-hidden="true">⛨</span>
      </template>
    </ChoiceButton>

    <div class="mt-6 flex items-center gap-3">
      <button
        type="button"
        class="grid h-10 w-10 place-items-center rounded-full border border-line bg-paper text-ink disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="index <= 0"
        aria-label="Previous blank"
        @click="emit('prev-field')"
      >
        <IconPrevBlank />
      </button>
    </div>

    <ButtonText class="!mt-6" @click="emit('back-upload')">Back</ButtonText>
    <ReviewFootnote class="mt-2" />
  </aside>
</template>