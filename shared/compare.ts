export const COMPARE_COOKIE_NAME = 'compare'
export const COMPARE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 jours
export const COMPARE_MAX_PRODUCTS = 3
export const COMPARE_FULL_MESSAGE = 'Comparateur plein : retirez un produit pour en ajouter un autre.'

export type CompareActionResult = { success: true } | { success: false, message: string }

function toCandidates(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.flatMap(toCandidates)
  if (typeof value === 'string') return value.split(',')
  return [value]
}

function toProductId(value: unknown): number | null {
  if (typeof value === 'number') return Number.isInteger(value) && value > 0 ? value : null
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null
  const id = Number(value.trim())
  return id > 0 ? id : null
}

/**
 * Normalizes any user-provided selection (URL query `3,17,42`, repeated query
 * params, cookie array): non-numeric ids and duplicates are dropped and the
 * result is capped at COMPARE_MAX_PRODUCTS, keeping the original order.
 */
export function parseCompareIds(value: unknown): number[] {
  const ids: number[] = []
  for (const candidate of toCandidates(value)) {
    const id = toProductId(candidate)
    if (id !== null && !ids.includes(id)) ids.push(id)
    if (ids.length === COMPARE_MAX_PRODUCTS) break
  }
  return ids
}

export function serializeCompareIds(ids: number[]): string {
  return ids.join(',')
}

/** Same products regardless of order: the column order alone is not a different selection. */
export function isSameSelection(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every(id => b.includes(id))
}

/** Decodes the `compare` cookie defensively (it may have been set by another app on the same host). */
export function decodeCompareCookie(raw: string): number[] {
  try {
    return parseCompareIds(JSON.parse(decodeURIComponent(raw)))
  } catch {
    return []
  }
}
