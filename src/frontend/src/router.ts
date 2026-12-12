import { createRouter, createWebHistory } from 'vue-router'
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
import ContractSuccessView from './views/ContractSuccessView.vue'
import NotFoundView from './views/NotFoundView.vue'
import {
  clearGeneration,
  getGenerationSession,
  hasGenerationSession,
} from './generation/useGenerationSession.js'
import { getLastSavedTemplate } from './drafts/useTemplateDraft.js'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/templates',
    },
    {
      path: '/templates',
      name: 'templates-new',
      component: TemplateUploadView,
    },
    {
      path: '/templates/analysis',
      name: 'templates-analysis',
      component: TemplateAnalysisView,
    },
    {
      path: '/templates/review',
      name: 'templates-review',
      component: TemplateReviewView,
    },
    {
      path: '/templates/summary',
      name: 'templates-summary',
      component: TemplateSummaryView,
    },
    {
      path: '/templates/ready',
      name: 'templates-ready',
      component: TemplateReadyView,
    },
    {
      path: '/contracts',
      name: 'contracts-new',
      component: ContractsChooseView,
    },
    {
      path: '/contracts/fill',
      name: 'contracts-new-fill',
      component: ContractFillView,
    },
    {
      path: '/contracts/review',
      name: 'contracts-new-review',
      component: ContractReviewView,
    },
    {
      path: '/contracts/success',
      name: 'contracts-success',
      component: ContractSuccessView,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

const generationRouteNames = new Set([
  'contracts-new-fill',
  'contracts-new-review',
  'contracts-success',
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
    !to.path.startsWith('/contracts')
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

  if (to.name === 'contracts-success' && !getGenerationSession()?.downloaded) {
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
