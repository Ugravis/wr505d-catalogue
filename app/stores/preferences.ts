import { defineStore } from 'pinia'
import {
  decodePreferences,
  decodeTheme,
  DEFAULT_PREFERENCES,
  PREFERENCES_COOKIE_MAX_AGE,
  PREFERENCES_COOKIE_NAME,
  THEME_COOKIE_NAME,
  type AccessibilityPreferences,
  type ColorTheme
} from '@/utils/preferences'

export const usePreferencesStore = defineStore('preferences', () => {
  // Cookies, so that the server renders the page with the right classes.
  const theme = useCookie<ColorTheme>(THEME_COOKIE_NAME, {
    default: () => 'system',
    decode: decodeTheme,
    maxAge: PREFERENCES_COOKIE_MAX_AGE,
    sameSite: 'lax',
    path: '/'
  })

  const preferences = useCookie<AccessibilityPreferences>(PREFERENCES_COOKIE_NAME, {
    default: () => ({ ...DEFAULT_PREFERENCES }),
    decode: decodePreferences,
    maxAge: PREFERENCES_COOKIE_MAX_AGE,
    sameSite: 'lax',
    path: '/'
  })

  /** Theme of the system, only known in the browser. */
  const isSystemDark = ref(false)
  const isDark = computed(() => theme.value === 'system' ? isSystemDark.value : theme.value === 'dark')

  function toggleTheme() {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  function update(changes: Partial<AccessibilityPreferences>) {
    preferences.value = { ...preferences.value, ...changes }
  }

  function reset() {
    theme.value = 'system'
    preferences.value = { ...DEFAULT_PREFERENCES }
  }

  return { theme, preferences, isSystemDark, isDark, toggleTheme, update, reset }
})
