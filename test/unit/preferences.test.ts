import { describe, expect, it } from 'vitest'
import { decodePreferences, decodeTheme, DEFAULT_PREFERENCES, getRootClasses } from '../../app/utils/preferences'

describe('decodeTheme', () => {
  it('keeps a known theme and follows the system otherwise', () => {
    expect(decodeTheme('dark')).toBe('dark')
    expect(decodeTheme('blue')).toBe('system')
  })
})

describe('decodePreferences', () => {
  it('reads an encoded cookie', () => {
    const preferences = { ...DEFAULT_PREFERENCES, textSize: 'large', highContrast: true }
    expect(decodePreferences(encodeURIComponent(JSON.stringify(preferences)))).toEqual(preferences)
  })

  it.each(['', '%', 'null', '"text"', '{"textSize":"huge","highContrast":"yes"}'])('falls back on the defaults for %s', (raw) => {
    expect(decodePreferences(raw)).toEqual(DEFAULT_PREFERENCES)
  })
})

describe('getRootClasses', () => {
  it('adds nothing by default', () => {
    expect(getRootClasses(DEFAULT_PREFERENCES, false)).toEqual([])
  })

  it('adds one class for each active setting', () => {
    const preferences = { textSize: 'larger', highContrast: true, textSpacing: true, underlineLinks: true, reduceMotion: true } as const
    expect(getRootClasses(preferences, true)).toEqual(['dark', 'text-size-larger', 'high-contrast', 'text-spacing', 'underline-links', 'reduce-motion'])
  })
})
