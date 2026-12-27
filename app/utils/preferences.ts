export const THEME_COOKIE_NAME = 'theme'
export const PREFERENCES_COOKIE_NAME = 'preferences'
export const PREFERENCES_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

export const THEME_OPTIONS = [
  { value: 'system', label: 'Système' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' }
] as const

export const TEXT_SIZE_OPTIONS = [
  { value: 'normal', label: 'Normale' },
  { value: 'large', label: 'Grande' },
  { value: 'larger', label: 'Très grande' }
] as const

export type ColorTheme = typeof THEME_OPTIONS[number]['value']
export type TextSize = typeof TEXT_SIZE_OPTIONS[number]['value']

export interface AccessibilityPreferences {
  textSize: TextSize
  highContrast: boolean
  textSpacing: boolean
  underlineLinks: boolean
  reduceMotion: boolean
}

export const DEFAULT_PREFERENCES: Readonly<AccessibilityPreferences> = {
  textSize: 'normal',
  highContrast: false,
  textSpacing: false,
  underlineLinks: false,
  reduceMotion: false
}

function findOption<T extends string>(options: readonly { value: T }[], value: unknown, fallback: T): T {
  return options.find(option => option.value === value)?.value ?? fallback
}

/** An unknown value follows the theme of the system. */
export function decodeTheme(raw: string): ColorTheme {
  return findOption(THEME_OPTIONS, raw, 'system')
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(decodeURIComponent(raw))
  } catch {
    return null
  }
}

/** Never throws: anything missing or invalid in the cookie takes its default value. */
export function decodePreferences(raw: string): AccessibilityPreferences {
  const parsed = parseJson(raw)
  const values = new Map<string, unknown>(typeof parsed === 'object' && parsed !== null ? Object.entries(parsed) : [])

  return {
    textSize: findOption(TEXT_SIZE_OPTIONS, values.get('textSize'), DEFAULT_PREFERENCES.textSize),
    highContrast: values.get('highContrast') === true,
    textSpacing: values.get('textSpacing') === true,
    underlineLinks: values.get('underlineLinks') === true,
    reduceMotion: values.get('reduceMotion') === true
  }
}

/** Classes of the `<html>` element, styled in tailwind.css. */
export function getRootClasses(preferences: AccessibilityPreferences, isDark: boolean): string[] {
  const classes = {
    'dark': isDark,
    'text-size-large': preferences.textSize === 'large',
    'text-size-larger': preferences.textSize === 'larger',
    'high-contrast': preferences.highContrast,
    'text-spacing': preferences.textSpacing,
    'underline-links': preferences.underlineLinks,
    'reduce-motion': preferences.reduceMotion
  }
  return Object.entries(classes).filter(([, isActive]) => isActive).map(([name]) => name)
}
