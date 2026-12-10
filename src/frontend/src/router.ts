import { createRouter, createWebHashHistory } from 'vue-router'
import TemplateUploadView from './views/TemplateUploadView.vue'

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
  ],
})
