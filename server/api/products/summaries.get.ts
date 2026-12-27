import type { DummyJsonProductSummary } from '#types/dummyjson'
import { parseRecentlyViewed, RECENTLY_VIEWED_MAX } from '#shared/utils/recentlyViewed'

/**
 * `GET /api/products/summaries?ids=12,5,3`: DummyJSON cannot fetch several
 * products by id, so the BFF fans out in parallel server-side (one browser
 * request) through the cached single-product fetch, then projects each product
 * to its light summary. Unknown or failing products are skipped; order is kept.
 */
export default defineEventHandler(async (event): Promise<DummyJsonProductSummary[]> => {
  const ids = parseRecentlyViewed(getQuery(event).ids, RECENTLY_VIEWED_MAX)
  if (ids === null) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiants invalides' })
  }

  const results = await Promise.allSettled(ids.map(id => getUpstreamProduct(id)))

  return results.flatMap((result) => {
    if (result.status !== 'fulfilled') return []
    const { id, title, price, thumbnail, category } = result.value
    return [{ id, title, price, thumbnail, category }]
  })
})
