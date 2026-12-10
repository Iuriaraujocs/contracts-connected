<script setup lang="ts">
import { RouterLink } from 'vue-router'

const provider = defineModel<string>('provider', { required: true })
</script>

<template>
  <header
    class="app-header sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-paper px-[5vw] py-3"
  >
    <RouterLink
      :to="{ name: 'templates-new' }"
      class="flex items-center gap-2.5 rounded-sm font-display text-base font-extrabold leading-none tracking-[-0.03em] text-ink no-underline hover:opacity-90"
    >
      <span class="brand-mark" aria-hidden="true" />
      Contracts connected
    </RouterLink>
    <label
      class="flex items-center gap-2 text-sm font-bold text-muted"
      for="provider"
    >
      Read files with
      <select
        id="provider"
        v-model="provider"
        name="provider"
        class="min-h-10 rounded-md border border-line bg-paper px-2 py-2 text-sm font-bold text-ink"
      >
        <option value="gemini">Gemini</option>
        <option value="groq">Groq</option>
        <option value="demo">Demo</option>
      </select>
    </label>
  </header>
</template>
