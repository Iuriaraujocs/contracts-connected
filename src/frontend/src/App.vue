<script setup lang="ts">
import { provide, ref } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import ModeTabs from './components/ModeTabs.vue'
import { analysisProviderKey } from './injection-keys.js'

const provider = ref('demo')
provide(analysisProviderKey, provider)
</script>

<template>
  <AppHeader v-model:provider="provider" />
  <div class="app-content-width">
    <div class="flow-column">
      <ModeTabs active="template" />
    </div>
    <RouterView />
  </div>
</template>
