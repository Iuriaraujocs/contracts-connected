<script setup lang="ts">
defineProps<{
  active: 'template' | 'subcontract'
}>()
</script>

<template>
  <div class="flex gap-2 pt-6">
    <button
      type="button"
      class="border-0 bg-transparent px-1 py-2 text-sm"
      :class="
        active === 'template'
          ? 'font-bold text-ink'
          : 'font-medium text-muted'
      "
      aria-pressed="true"
    >
      Set up a template
    </button>
    <button
      type="button"
      class="border-0 bg-transparent px-1 py-2 text-sm font-medium text-muted opacity-60"
      disabled
      title="Coming soon"
    >
      Create a subcontract
    </button>
  </div>
</template>