export const RECENTLY_VIEWED_COOKIE_NAME = 'recently_viewed'
export const RECENTLY_VIEWED_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 jours
export const RECENTLY_VIEWED_MAX = 10

const PRODUCT_ID_PATTERN = /^[1-9]\d*$/

function toProductId(token: string): number | null {
  if (!PRODUCT_ID_PATTERN.test(token)) return null
  const id = Number(token)
  return Number.isSafeInteger(id) ? id : null
}

/** Moves `id` to the head of `ids`, without duplicates, keeping at most `max` ids (the oldest drop out). */
export function pushRecentlyViewed(ids: readonly number[], id: number, max = RECENTLY_VIEWED_MAX): number[] {
  if (!Number.isSafeInteger(id) || id < 1) return [...ids]
  return [id, ...ids.filter(existing => existing !== id)].slice(0, max)
}

/**
 * Parses a serialized history (`"12,5,3"`, most recent first).
 * Returns `null` when the value is not a well-formed list of positive integers
 * (`"abc"`, `"1,,2"`, `null`...): the caller must then discard it entirely.
 * A well-formed but redundant value (`"5,5,5"`, more than `max` ids) is
 * normalized instead: duplicates keep their most recent position.
 */
export function parseRecentlyViewed(value: unknown, max = RECENTLY_VIEWED_MAX): number[] | null {
  if (typeof value !== 'string') return null
  if (value === '') return []

  const ids: number[] = []
  for (const token of value.split(',')) {
    const id = toProductId(token)
    if (id === null) return null
    if (!ids.includes(id)) ids.push(id)
  }
  return ids.slice(0, max)
}

export function serializeRecentlyViewed(ids: readonly number[]): string {
  return ids.join(',')
}

/**
 * `useCookie` decoder. Never throws: a corrupted or hand-edited cookie yields
 * `null`, which makes `useCookie` fall back to its default and write it back,
 * so the cookie is reset instead of crashing the page.
 */
export function decodeRecentlyViewedCookie(raw: string): number[] | null {
  try {
    return parseRecentlyViewed(decodeURIComponent(raw))
  } catch {
    return null
  }
}

export function encodeRecentlyViewedCookie(ids: readonly number[] | null): string {
  return encodeURIComponent(serializeRecentlyViewed(ids ?? []))
}
