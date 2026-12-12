import { createRouter, createWebHashHistory } from 'vue-router'
import {
  getTemplateDraft,
  hasTemplateDraft,
  resetTemplateDraft,
} from './drafts/useTemplateDraft.js'
import TemplateUploadView from './views/TemplateUploadView.vue'
import TemplateAnalysisView from './views/TemplateAnalysisView.vue'
import TemplateReviewView from './views/TemplateReviewView.vue'
import TemplateSummaryView from './views/TemplateSummaryView.vue'
import TemplateReadyView from './views/TemplateReadyView.vue'
import ContractsChooseView from './views/ContractsChooseView.vue'
import ContractFillView from './views/ContractFillView.vue'
import ContractReviewView from './views/ContractReviewView.vue'
import {
  clearGeneration,
  hasGenerationSession,
} from './generation/useGenerationSession.js'
import { getLastSavedTemplate } from './drafts/useTemplateDraft.js'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/templates/new',
    },
    {
      path: '/templates/new',
      name: 'templates-new',
      component: TemplateUploadView,
    },
    {
      path: '/templates/new/analysis',
      name: 'templates-analysis',
      component: TemplateAnalysisView,
    },
    {
      path: '/templates/new/review',
      name: 'templates-review',
      component: TemplateReviewView,
    },
    {
      path: '/templates/new/summary',
      name: 'templates-summary',
      component: TemplateSummaryView,
    },
    {
      path: '/templates/new/ready',
      name: 'templates-ready',
      component: TemplateReadyView,
    },
    {
      path: '/contracts/new',
      name: 'contracts-new',
      component: ContractsChooseView,
    },
    {
      path: '/contracts/new/fill',
      name: 'contracts-new-fill',
      component: ContractFillView,
    },
    {
      path: '/contracts/new/review',
      name: 'contracts-new-review',
      component: ContractReviewView,
    },
  ],
})

const generationRouteNames = new Set([
  'contracts-new-fill',
  'contracts-new-review',
  'contracts-new',
])

function isGenerationFlowRoute(
  name: string | symbol | null | undefined,
): boolean {
  return typeof name === 'string' && generationRouteNames.has(name)
}

router.beforeEach((to, from) => {
  if (
    isGenerationFlowRoute(from.name) &&
    !isGenerationFlowRoute(to.name) &&
    !to.path.startsWith('/contracts/new')
  ) {
    clearGeneration()
  }

  if (to.name === 'contracts-new') {
    resetTemplateDraft()
    return true
  }

  if (
    (to.name === 'contracts-new-fill' || to.name === 'contracts-new-review') &&
    !hasGenerationSession()
  ) {
    return { name: 'contracts-new' }
  }

  const draft = getTemplateDraft()

  if (to.name === 'templates-analysis') {
    if (!hasTemplateDraft()) {
      return { name: 'templates-new' }
    }
    if (draft?.phase === 'review') {
      return { name: 'templates-review' }
    }
    if (draft?.phase === 'summary') {
      return { name: 'templates-summary' }
    }
    return true
  }

  if (to.name === 'templates-review') {
    if (!hasTemplateDraft()) {
      return { name: 'templates-new' }
    }
    if (draft?.phase === 'failed' || draft?.phase === 'reading') {
      return { name: 'templates-analysis' }
    }
    if (draft?.phase === 'holding') {
      return { name: 'templates-new' }
    }
    if (draft?.phase === 'summary') {
      return { name: 'templates-summary' }
    }
    if (!draft || draft.suggestions.length === 0) {
      return { name: 'templates-summary' }
    }
    return true
  }

  if (to.name === 'templates-summary') {
    if (!draft || draft.phase !== 'summary') {
      return { name: 'templates-new' }
    }
    return true
  }

  if (to.name === 'templates-ready') {
    if (!getLastSavedTemplate()) {
      return { name: 'templates-new' }
    }
    return true
  }

  return true
})
