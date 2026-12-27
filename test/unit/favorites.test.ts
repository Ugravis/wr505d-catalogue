import { describe, expect, it } from 'vitest'
import { decodeFavoritesCookie, encodeFavoritesCookie, FAVORITES_MAX, toggleFavorite } from '../../shared/favorites'

describe('toggleFavorite', () => {
  it('adds at the head, then removes', () => {
    expect(toggleFavorite([1], 2)).toEqual([2, 1])
    expect(toggleFavorite([2, 1], 2)).toEqual([1])
  })

  it('drops the oldest above the limit', () => {
    const full = Array.from({ length: FAVORITES_MAX }, (_, index) => index + 1)
    const ids = toggleFavorite(full, 999)
    expect(ids).toHaveLength(FAVORITES_MAX)
    expect(ids).not.toContain(FAVORITES_MAX)
  })
})

describe('favorites cookie', () => {
  it('survives a round trip', () => {
    expect(decodeFavoritesCookie(encodeFavoritesCookie([12, 5]))).toEqual([12, 5])
  })

  it.each(['abc', '1,,2', '%'])('is empty for the corrupted value %s', (raw) => {
    expect(decodeFavoritesCookie(raw)).toEqual([])
  })
})
