<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  deleteTemplate,
  getTemplateById,
  listTemplates,
  type TemplateListItem,
  type TemplatesApiError,
} from '../api/templates.js'
import { startFromTemplate } from '../generation/useGenerationSession.js'
import ContractsEmptyState from '../components/contracts/ContractsEmptyState.vue'
import RemoveTemplateModal from '../components/contracts/RemoveTemplateModal.vue'
import TemplateChoiceCard from '../components/contracts/TemplateChoiceCard.vue'
import Callout from '../components/Callout.vue'
import StepCounter from '../components/StepCounter.vue'
import StepIntro from '../components/StepIntro.vue'

const router = useRouter()
const templates = ref<TemplateListItem[]>([])
const loading = ref(true)
const chooseLoadingId = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const pendingRemove = ref<TemplateListItem | null>(null)
const removeConfirming = ref(false)

async function loadTemplates() {
  loading.value = true
  errorMessage.value = null
  successMessage.value = null
  try {
    const response = await listTemplates()
    templates.value = response.templates
  } catch {
    errorMessage.value = 'Templates could not be loaded. Try again in a moment.'
  } finally {
    loading.value = false
  }
}

function onRemoveClick(item: TemplateListItem) {
  successMessage.value = null
  pendingRemove.value = item
}

function onRemoveCancel() {
  if (removeConfirming.value) {
    return
  }
  pendingRemove.value = null
}

async function onRemoveConfirm() {
  const item = pendingRemove.value
  if (!item || removeConfirming.value) {
    return
  }
  removeConfirming.value = true
  try {
    await deleteTemplate(item.id)
    templates.value = templates.value.filter((entry) => entry.id !== item.id)
    successMessage.value = `Template "${item.title}" removed.`
  } catch (error) {
    const body = error as TemplatesApiError
    if (body.error?.code === 'not_found') {
      errorMessage.value =
        'That template was already removed. Refreshing the list.'
      await loadTemplates()
      return
    }
    errorMessage.value = 'Could not remove this template. Try again.'
  } finally {
    removeConfirming.value = false
    pendingRemove.value = null
  }
}

async function onChoose(templateId: string) {
  chooseLoadingId.value = templateId
  errorMessage.value = null
  successMessage.value = null
  try {
    const detail = await getTemplateById(templateId)
    startFromTemplate(detail)
    await router.push({ name: 'contracts-new-fill' })
  } catch (error) {
    const body = error as TemplatesApiError
    if (body.error?.code === 'not_found') {
      errorMessage.value =
        'That template is no longer available. The list has been refreshed.'
      await loadTemplates()
      return
    }
    errorMessage.value = 'Could not open this template. Try again.'
  } finally {
    chooseLoadingId.value = null
  }
}

onMounted(() => {
  void loadTemplates()
})
</script>

<template>
  <main class="py-6">
    <div class="flow-column max-w-none!">
      <StepCounter eyebrow="New subcontract" :step="1" :total="3" />
      <StepIntro
        title="Which subcontract are you creating?"
        subtitle="Pick a confirmed template. You can remove templates you no longer need."
      />
    </div>

    <Callout v-if="errorMessage" class="mt-6" variant="warning" role="alert">
      {{ errorMessage }}
    </Callout>

    <Callout
      v-if="successMessage"
      class="mt-6"
      variant="success"
      role="status"
    >
      {{ successMessage }}
    </Callout>

    <p
      v-if="loading"
      class="mt-10 text-center text-sm text-muted"
      role="status"
    >
      Loading templates…
    </p>
    <ContractsEmptyState v-else-if="templates.length === 0" class="mt-6" />
    <div v-else class="library mt-8 flex flex-col gap-4">
      <TemplateChoiceCard
        v-for="item in templates"
        :key="item.id"
        :title="item.title"
        :category="item.category"
        :merge-field-count="item.mergeFieldCount"
        :choose-loading="chooseLoadingId === item.id"
        @remove="onRemoveClick(item)"
        @choose="onChoose(item.id)"
      />
    </div>

    <RemoveTemplateModal
      :open="pendingRemove !== null"
      :title="pendingRemove?.title ?? ''"
      :disabled="removeConfirming"
      @close="onRemoveCancel"
      @confirm="onRemoveConfirm"
    />
  </main>
</template>
