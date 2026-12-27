import type { DummyJsonProduct } from '#types/dummyjson'
import { parseFavorites } from '#shared/favorites'
import { DEFAULT_SORT } from '#shared/products'

/** `GET /api/products/batch?ids=12,5,3`: full products in the order of the ids, unknown ones skipped. */
export default defineEventHandler(async (event): Promise<DummyJsonProduct[]> => {
  const ids = parseFavorites(getQuery(event).ids)
  if (ids === null) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiants invalides' })
  }
  if (ids.length === 0) return []

  // The whole catalogue is one cached request, against one request for each id.
  const products = await getUpstreamProducts('', '', DEFAULT_SORT)
  const productById = new Map(products.map(product => [product.id, product]))
  return ids.flatMap(id => productById.get(id) ?? [])
})
