import { parseRecentlyViewed, serializeRecentlyViewed } from './utils/recentlyViewed'

export const FAVORITES_COOKIE_NAME = 'favorites'
export const FAVORITES_COOKIE_MAX_AGE = 60 * 60 * 24 * 365
/** Keeps the cookie small; the oldest favorites drop out. */
export const FAVORITES_MAX = 60

/** Parses `"12,5,3"`, most recent first. Null when it is not a list of product ids. */
export function parseFavorites(value: unknown): number[] | null {
  return parseRecentlyViewed(value, FAVORITES_MAX)
}

export function toggleFavorite(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter(existing => existing !== id) : [id, ...ids].slice(0, FAVORITES_MAX)
}

/** `useCookie` decoder: a corrupted cookie is an empty list. */
export function decodeFavoritesCookie(raw: string): number[] {
  try {
    return parseFavorites(decodeURIComponent(raw)) ?? []
  } catch {
    return []
  }
}

export function encodeFavoritesCookie(ids: readonly number[]): string {
  return encodeURIComponent(serializeRecentlyViewed(ids))
}
