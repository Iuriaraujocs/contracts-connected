<script setup lang="ts">
defineProps<{
  disabled?: boolean
  loading?: boolean
}>()
</script>

<template>
  <button
    type="button"
    class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-action px-4 py-3 text-sm font-semibold text-white shadow-none disabled:cursor-not-allowed disabled:opacity-40 sm:w-full"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span
      v-if="loading"
      class="file-spin h-4! w-4 shrink-0 border-[1.5px] mb-0"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
