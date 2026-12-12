<script setup lang="ts">
import { computed } from 'vue'
import ButtonPrimary from '../ButtonPrimary.vue'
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
  <article class="flex items-center gap-4 rounded-lg border border-line bg-surface p-5">
    <div
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[var(--color-manila)] text-ink"
    >
      <IconFile class="h-6 w-6" />
    </div>
    <div class="min-w-0 flex-1 text-left">
      <h3 class="font-display text-xl font-semibold text-ink">{{ title }}</h3>
      <p class="mt-1 text-sm text-muted">{{ metaLine }}</p>
    </div>
    <div class="flex shrink-0 flex-nowrap items-center justify-end gap-3">
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-md bg-[var(--color-danger)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-danger-hover)] disabled:cursor-not-allowed disabled:opacity-40"
        @click="emit('remove')"
      >
        Remove
      </button>
      <ButtonPrimary
        class="mt-0! w-auto! shrink-0 sm:w-auto!"
        :loading="chooseLoading"
        :disabled="chooseLoading"
        @click="emit('choose')"
      >
        Choose
      </ButtonPrimary>
    </div>
  </article>
</template>