const FADE_DURATION_MS = 250

/**
 * Fades the content in when the page changes. A Vue transition would mount the page
 * outside of the document first, and its heading could not receive the focus.
 */
export function usePageFade(container: Readonly<Ref<HTMLElement | null>>) {
  const nuxtApp = useNuxtApp()
  const store = usePreferencesStore()

  const stop = nuxtApp.hook('page:finish', () => {
    if (nuxtApp.isHydrating || store.preferences.reduceMotion) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Opacity only: a transform would detach the bars fixed at the bottom of the screen.
    container.value?.animate({ opacity: [0, 1] }, { duration: FADE_DURATION_MS, easing: 'ease-out' })
  })
  onScopeDispose(stop)
}
