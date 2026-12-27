import { useEventListener } from '@vueuse/core'
import { getRootClasses } from '@/utils/preferences'

const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Applies the display preferences to the document. Called by the roots of the app: app.vue and error.vue. */
export function useDocumentPreferences() {
  const store = usePreferencesStore()

  useHead({
    htmlAttrs: {
      lang: 'fr',
      class: computed(() => getRootClasses(store.preferences, store.isDark))
    }
  })

  // The server does not know the theme of the system: this runs before the first paint to avoid a flash.
  if (import.meta.server && store.theme === 'system') {
    useHead({
      script: [{ innerHTML: `if(matchMedia('${DARK_QUERY}').matches)document.documentElement.classList.add('dark')` }]
    })
  }

  const media = import.meta.client ? window.matchMedia(DARK_QUERY) : undefined
  // Once mounted only, so that the hydrated page matches the one of the server.
  onMounted(() => {
    store.isSystemDark = media?.matches ?? false
  })
  useEventListener(media, 'change', (event: MediaQueryListEvent) => {
    store.isSystemDark = event.matches
  })
}
