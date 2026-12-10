import { nextTick, ref } from 'vue'
import { SuperDoc } from 'superdoc'

const READY_TIMEOUT_MS = 15_000

const CONTENT_OBSERVER_OPTIONS: MutationObserverInit = {
  childList: true,
  subtree: true,
  characterData: true,
}

export function useSuperDocView() {
  const host = ref<HTMLElement | null>(null)
  const loading = ref(false)
  let instance: SuperDoc | null = null
  let contentObserver: MutationObserver | null = null

  function stopObservingContent() {
    contentObserver?.disconnect()
    contentObserver = null
  }

  /** SuperDoc paints pages asynchronously after construction and may repaint later. */
  function observeContent(onChange: () => void) {
    stopObservingContent()
    if (!host.value || typeof MutationObserver === 'undefined') {
      return
    }
    contentObserver = new MutationObserver(onChange)
    contentObserver.observe(host.value, CONTENT_OBSERVER_OPTIONS)
  }

  function withoutObservingContent(change: () => void) {
    if (!contentObserver || !host.value) {
      change()
      return
    }
    contentObserver.disconnect()
    try {
      change()
    } finally {
      contentObserver.observe(host.value, CONTENT_OBSERVER_OPTIONS)
    }
  }

  function teardown() {
    stopObservingContent()
    instance?.destroy()
    instance = null
  }

  async function mountBlob(blob: Blob): Promise<boolean> {
    if (!host.value) {
      return false
    }
    teardown()
    loading.value = true
    try {
      const ready = await new Promise<boolean>((resolve) => {
        const fallback = setTimeout(() => resolve(true), READY_TIMEOUT_MS)
        const settle = (ok: boolean) => {
          clearTimeout(fallback)
          resolve(ok)
        }
        instance = new SuperDoc({
          selector: host.value!,
          document: blob,
          documentMode: 'viewing',
          onReady: () => settle(true),
          onContentError: () => settle(false),
        })
      })
      loading.value = false
      if (!ready) {
        teardown()
      }
      return ready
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
    observeContent,
    withoutObservingContent,
  }
}