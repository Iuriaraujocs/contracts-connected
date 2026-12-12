<script setup lang="ts">
import ButtonSecondary from '../ButtonSecondary.vue'
import Modal from '../Modal.vue'

defineProps<{
  open: boolean
  title: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()
</script>

<template>
  <Modal :open="open" labelled-by="remove-template-title" @close="emit('close')">
    <h2 id="remove-template-title" class="font-display text-xl font-semibold text-ink">
      Remove this template?
    </h2>
    <p class="mt-2 text-sm text-muted">
      "{{ title }}" will be permanently removed. This cannot be undone.
    </p>
    <div class="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
      <button
        type="button"
        class="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-danger)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-danger-hover)] disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="disabled"
        :aria-busy="disabled ? 'true' : undefined"
        @click="emit('confirm')"
      >
        <span
          v-if="disabled"
          class="file-spin h-4! w-4 shrink-0 border-[1.5px] mb-0"
          aria-hidden="true"
        />
        {{ disabled ? 'Removing…' : 'Remove' }}
      </button>
      <ButtonSecondary class="mt-0!" :disabled="disabled" @click="emit('close')">
        Cancel
      </ButtonSecondary>
    </div>
  </Modal>
</template>
