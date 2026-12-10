<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import ModeTabs from './components/ModeTabs.vue'
import { analysisProviderKey } from './injection-keys.js'

const provider = ref('demo')
provide(analysisProviderKey, provider)

const route = useRoute()
const modeActive = computed<'template' | 'subcontract'>(() =>
  route.path.startsWith('/contracts') ? 'subcontract' : 'template',
)
</script>

<template>
  <AppHeader v-model:provider="provider" />
  <div class="app-content-width">
    <div class="flow-column">
      <ModeTabs :active="modeActive" />
    </div>
    <RouterView v-slot="{ Component, route: viewRoute }">
      <Transition name="route-fade" mode="out-in">
        <component :is="Component" :key="viewRoute.fullPath" />
      </Transition>
    </RouterView>
  </div>
</template>