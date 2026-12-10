import type { InjectionKey, Ref } from 'vue'

export const analysisProviderKey: InjectionKey<Ref<string>> =
  Symbol('analysisProvider')
