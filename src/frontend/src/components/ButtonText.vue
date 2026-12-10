<script setup lang="ts">
defineProps<{
  disabled?: boolean
}>()
</script>

<template>
  <button
    type="button"
    class="mt-3 w-full border-0 bg-transparent text-center text-sm font-semibold text-action underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>