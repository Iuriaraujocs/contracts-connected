<script setup lang="ts">
defineProps<{
  disabled?: boolean
}>()
</script>

<template>
  <button
    type="button"
    class="mt-3 inline-flex w-full items-center justify-center rounded-md border border-line bg-paper px-4 py-3 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>