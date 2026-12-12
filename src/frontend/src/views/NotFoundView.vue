<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goTemplates() {
  void router.push({ name: 'templates-new' })
}
</script>

<template>
  <main class="flow-column py-6">
    <article
      class="rounded-2xl border border-line bg-paper px-6 py-10 text-center shadow-card"
    >
      <p class="font-display text-3xl font-semibold text-ink">Page not found.</p>
      <p class="mt-2 text-sm text-muted">
        This address does not match any page.
      </p>
      <button
        type="button"
        class="mt-4 border-0 bg-transparent text-sm font-semibold text-action underline-offset-2 hover:underline"
        @click="goTemplates"
      >
        Back to templates
      </button>
    </article>
  </main>
</template>
