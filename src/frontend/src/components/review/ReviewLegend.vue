<script setup lang="ts">
defineOptions({ name: 'ReviewLegend' })
</script>

<template>
  <ul class="mt-4 space-y-2 text-sm text-muted">
    <li class="flex items-center gap-2">
      <span class="mark is-pending px-2">Pending</span>
      <span>Still needs a yes or no</span>
    </li>
    <li class="flex items-center gap-2">
      <span class="mark is-current px-2">Current</span>
      <span>Blank you are reviewing now</span>
    </li>
    <li class="flex items-center gap-2">
      <span class="mark is-variable px-2">Changes</span>
      <span>Fills in on each subcontract</span>
    </li>
    <li class="flex items-center gap-2">
      <span class="mark is-fixed px-2">Fixed</span>
      <span>Stays the same every time</span>
    </li>
  </ul>
</template>