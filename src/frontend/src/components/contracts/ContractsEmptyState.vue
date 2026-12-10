<script setup lang="ts">
import { useRouter } from 'vue-router'
import ButtonPrimary from '../ButtonPrimary.vue'
import IconFile from '../icons/IconFile.vue'

const router = useRouter()

function goSetup() {
  void router.push({ name: 'templates-new' })
}
</script>

<template>
  <div class="mx-auto max-w-md py-16 text-center">
    <div
      class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-canvas text-muted"
    >
      <IconFile class="h-8 w-8" />
    </div>
    <h2 class="mt-6 font-display text-2xl font-semibold text-ink">No template yet.</h2>
    <p class="mt-2 text-sm text-muted">
      Confirm a template first, then come back here to start a subcontract.
    </p>
    <ButtonPrimary class="mt-6" @click="goSetup">Set up a template</ButtonPrimary>
  </div>
</template>