<script setup lang="ts">
defineOptions({ name: 'UiCallout' })

defineProps<{
  variant: 'danger' | 'warning' | 'info' | 'success'
}>()
</script>

<template>
  <div
    class="rounded-md border px-4 py-3 text-sm"
    :class="{
      'border-danger-ink/20 bg-danger-soft text-danger-ink': variant === 'danger',
      'border-amber-600/25 bg-amber-50 text-amber-950': variant === 'warning',
      'border-line bg-[var(--color-primary-soft)] text-ink': variant === 'info',
      'border-success-ink/20 bg-success-soft text-success-ink':
        variant === 'success',
    }"
    :role="variant === 'danger' ? 'alert' : undefined"
  >
    <slot />
  </div>
</template>