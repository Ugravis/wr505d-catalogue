import { defineStore } from 'pinia'
import { decodeFavoritesCookie, encodeFavoritesCookie, FAVORITES_COOKIE_MAX_AGE, FAVORITES_COOKIE_NAME, toggleFavorite } from '#shared/favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  // Ids only, in a cookie: the list is known during SSR.
  const ids = useCookie<number[]>(FAVORITES_COOKIE_NAME, {
    default: () => [],
    decode: decodeFavoritesCookie,
    encode: encodeFavoritesCookie,
    maxAge: FAVORITES_COOKIE_MAX_AGE,
    sameSite: 'lax',
    path: '/'
  })

  const count = computed(() => ids.value.length)

  function has(productId: number): boolean {
    return ids.value.includes(productId)
  }

  function toggle(productId: number) {
    ids.value = toggleFavorite(ids.value, productId)
  }

  return { ids, count, has, toggle }
})
