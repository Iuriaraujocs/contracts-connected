<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <header class="mb-8 w-full text-center">
    <h1
      class="font-display text-[clamp(2rem,4vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink"
    >
      {{ title }}
    </h1>
    <p class="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted">
      {{ subtitle }}
    </p>
  </header>
</template>
