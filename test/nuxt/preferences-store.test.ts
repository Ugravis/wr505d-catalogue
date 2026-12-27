import { beforeEach, describe, expect, it } from 'vitest'
import { usePreferencesStore } from '../../app/stores/preferences'
import { DEFAULT_PREFERENCES } from '../../app/utils/preferences'

describe('usePreferencesStore', () => {
  beforeEach(() => {
    const store = usePreferencesStore()
    store.reset()
    store.isSystemDark = false
  })

  it('follows the system until a theme is chosen', () => {
    const store = usePreferencesStore()
    store.isSystemDark = true
    expect(store.isDark).toBe(true)

    store.toggleTheme()
    expect(store.theme).toBe('light')
    expect(store.isDark).toBe(false)
  })

  it('updates one setting without losing the others, then resets them all', () => {
    const store = usePreferencesStore()
    store.update({ textSize: 'large' })
    store.update({ highContrast: true })
    expect(store.preferences).toEqual({ ...DEFAULT_PREFERENCES, textSize: 'large', highContrast: true })

    store.reset()
    expect(store.preferences).toEqual(DEFAULT_PREFERENCES)
  })
})
