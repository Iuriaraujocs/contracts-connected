<script setup lang="ts">
import ButtonPrimary from '../ButtonPrimary.vue'
import ButtonSecondary from '../ButtonSecondary.vue'
import Modal from '../Modal.vue'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()
</script>

<template>
  <Modal :open="open" labelled-by="leave-generation-title" @close="emit('close')">
    <h2 id="leave-generation-title" class="font-display text-xl font-semibold text-ink">
      Leave this subcontract?
    </h2>
    <p class="mt-2 text-sm text-muted">
      Your edits are not saved yet. If you leave now, you will need to fill the
      form again from the template values.
    </p>
    <div class="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
      <ButtonPrimary class="mt-0!" @click="emit('confirm')">Leave</ButtonPrimary>
      <ButtonSecondary @click="emit('close')">Stay on this page</ButtonSecondary>
    </div>
  </Modal>
</template>