<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = defineProps<{
  active: 'template' | 'subcontract'
}>()

const router = useRouter()

const tabClass = (isActive: boolean) => [
  'mode-tab rounded-md border-0 bg-transparent px-2 py-2 text-sm transition-colors duration-200 ease-out',
  isActive
    ? 'cursor-default font-bold text-ink'
    : 'cursor-pointer font-medium text-muted hover:bg-[var(--color-primary-soft)] hover:text-ink',
]

function goTemplate() {
  if (props.active === 'template') {
    return
  }
  void router.push({ name: 'templates-new' })
}

function goSubcontract() {
  if (props.active === 'subcontract') {
    return
  }
  void router.push({ name: 'contracts-new' })
}
</script>

<template>
  <div class="flex gap-1 pt-6" role="tablist" aria-label="Workflow mode">
    <button
      type="button"
      :class="tabClass(active === 'template')"
      role="tab"
      :aria-selected="active === 'template'"
      @click="goTemplate"
    >
      Set up a template
    </button>
    <button
      type="button"
      :class="tabClass(active === 'subcontract')"
      role="tab"
      :aria-selected="active === 'subcontract'"
      @click="goSubcontract"
    >
      Create a subcontract
    </button>
  </div>
</template>