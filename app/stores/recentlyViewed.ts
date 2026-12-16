import { defineStore } from 'pinia'
import {
  RECENTLY_VIEWED_COOKIE_MAX_AGE,
  RECENTLY_VIEWED_COOKIE_NAME,
  decodeRecentlyViewedCookie,
  encodeRecentlyViewedCookie,
  pushRecentlyViewed
} from '#shared/utils/recentlyViewed'

export const useRecentlyViewedStore = defineStore('recentlyViewed', () => {
  // Ids only, in a cookie rather than localStorage: the history is known during
  // SSR, so the list is in the server HTML (no flash, no hydration mismatch).
  // A corrupted cookie decodes to null: useCookie then falls back to the
  // default and writes it back, which resets the cookie.
  const cookie = useCookie<number[] | null>(RECENTLY_VIEWED_COOKIE_NAME, {
    default: () => [],
    decode: decodeRecentlyViewedCookie,
    encode: encodeRecentlyViewedCookie,
    maxAge: RECENTLY_VIEWED_COOKIE_MAX_AGE,
    sameSite: 'lax',
    path: '/'
  })

  /** Most recent first. */
  const ids = computed<number[]>(() => cookie.value ?? [])

  function record(productId: number) {
    const next = pushRecentlyViewed(ids.value, productId)
    // Re-viewing the latest product changes nothing: skip the cookie write.
    if (next.join() !== ids.value.join()) cookie.value = next
  }

  function clear() {
    cookie.value = []
  }

  return { ids, record, clear }
})
