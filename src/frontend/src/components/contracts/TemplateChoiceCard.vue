<script setup lang="ts">
import { computed } from 'vue'
import ButtonPrimary from '../ButtonPrimary.vue'
import ButtonText from '../ButtonText.vue'
import IconFile from '../icons/IconFile.vue'

const props = defineProps<{
  title: string
  category: string | null
  mergeFieldCount: number
  chooseLoading?: boolean
}>()

const emit = defineEmits<{
  remove: []
  choose: []
}>()

const metaLine = computed(() => {
  const blanks =
    props.mergeFieldCount === 1
      ? '1 blank to fill'
      : `${props.mergeFieldCount} blanks to fill`
  if (props.category) {
    return `${props.category} · ${blanks}`
  }
  return blanks
})
</script>

<template>
  <article class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5">
    <div class="flex gap-4">
      <div
        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[var(--color-manila)] text-ink"
      >
        <IconFile class="h-6 w-6" />
      </div>
      <div class="min-w-0 text-left">
        <h3 class="font-display text-xl font-semibold text-ink">{{ title }}</h3>
        <p class="mt-1 text-sm text-muted">{{ metaLine }}</p>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <ButtonText @click="emit('remove')">Remove</ButtonText>
      <ButtonPrimary
        class="mt-0! w-auto flex-1 sm:flex-none"
        :loading="chooseLoading"
        :disabled="chooseLoading"
        @click="emit('choose')"
      >
        Choose
      </ButtonPrimary>
    </div>
  </article>
</template>