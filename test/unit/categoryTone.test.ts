import { describe, expect, it } from 'vitest'
import { getCategoryToneClass, getToneClassByIndex } from '../../app/utils/categoryTone'

describe('getCategoryToneClass', () => {
  it('returns the tone of a known category', () => {
    expect(getCategoryToneClass('groceries')).toBe('light-surface bg-sky')
  })

  it('falls back on the first tone for an unknown category', () => {
    expect(getCategoryToneClass('unknown')).toBe('light-surface bg-petal')
  })
})

describe('getToneClassByIndex', () => {
  it('cycles through the tones', () => {
    expect(getToneClassByIndex(1)).toBe('light-surface bg-butter')
    expect(getToneClassByIndex(5)).toBe(getToneClassByIndex(0))
  })

  it('falls back on the first tone for an invalid index', () => {
    expect(getToneClassByIndex(-1)).toBe('light-surface bg-petal')
  })
})
