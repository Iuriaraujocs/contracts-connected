import { nextTick, ref } from 'vue'
import { SuperDoc } from 'superdoc'

export function useSuperDocView() {
  const host = ref<HTMLElement | null>(null)
  const loading = ref(false)
  let instance: SuperDoc | null = null

  function teardown() {
    instance?.destroy()
    instance = null
  }

  async function mountBlob(blob: Blob): Promise<boolean> {
    if (!host.value) {
      return false
    }
    teardown()
    try {
      instance = new SuperDoc({
        selector: host.value,
        document: blob,
        documentMode: 'viewing',
      })
      loading.value = false
      return true
    } catch {
      teardown()
      loading.value = false
      return false
    }
  }

  async function mount(file: File): Promise<boolean> {
    const buffer = await file.arrayBuffer()
    const blob = new Blob([buffer], {
      type:
        file.type ||
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    })
    return mountBlob(blob)
  }

  function getPreviewDocument(): unknown {
    if (!instance) {
      return null
    }
    const extended = instance as {
      activeDocument?: { contentControls?: unknown }
      getDocument?: () => unknown
    }
    if (extended.getDocument) {
      return extended.getDocument()
    }
    return extended.activeDocument ?? null
  }

  async function mountWhenReady(file: File) {
    loading.value = true
    await nextTick()
    await mount(file)
  }

  return {
    host,
    loading,
    mount,
    mountBlob,
    mountWhenReady,
    teardown,
    getPreviewDocument,
  }
}