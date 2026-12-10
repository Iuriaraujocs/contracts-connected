<script setup lang="ts">
import { computed } from 'vue'
import Callout from './Callout.vue'
import ButtonPrimary from './ButtonPrimary.vue'
import ButtonText from './ButtonText.vue'
import IconFile from './icons/IconFile.vue'

const props = defineProps<{
  title: string
  category: string
  fileName: string
  providerLabel: string | null
  providerNamedInMessage: boolean
}>()

const emit = defineEmits<{
  retry: []
  back: []
}>()

const categoryDisplay = computed(() =>
  props.category.trim() ? props.category : 'None',
)
</script>

<template>
  <article
    class="rounded-2xl border border-line bg-paper px-6 py-10 text-center shadow-card md:px-12"
  >
    <div
      class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-danger-soft text-danger-ink"
    >
      <IconFile class="h-7 w-7" />
    </div>
    <h1 class="font-serif text-xl text-ink">We didn't get a reading back.</h1>

    <Callout variant="danger" class="mx-auto mt-6 max-w-lg text-left">
      <template v-if="providerNamedInMessage && providerLabel">
        {{ providerLabel }} didn't send a reading back. Your title, category, and file
        are still here. Choose another option in the corner and read the file again.
      </template>
      <template v-else>
        We didn't get a reading back. Your title, category, and file are still here.
        Read the file again.
      </template>
    </Callout>

    <dl class="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
      <div class="flex justify-between gap-4">
        <dt class="text-muted">Title</dt>
        <dd class="font-medium text-ink">{{ title }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-muted">Category</dt>
        <dd class="font-medium text-ink">{{ categoryDisplay }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-muted">File</dt>
        <dd class="font-medium text-ink">{{ fileName }}</dd>
      </div>
    </dl>

    <ButtonPrimary class="mx-auto mt-8 max-w-sm" @click="emit('retry')">
      Read the file again →
    </ButtonPrimary>
    <ButtonText @click="emit('back')">Back</ButtonText>
  </article>
</template>