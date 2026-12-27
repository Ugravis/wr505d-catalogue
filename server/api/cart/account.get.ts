import type { AccountCart } from '#shared/cart'

/**
 * `GET /api/cart/account`: cart saved on the signed-in account. The user id comes
 * from the session, never from the client. Products that no longer exist are dropped.
 */
export default defineEventHandler(async (event): Promise<AccountCart> => {
  const user = await withSession(event, fetchMeUpstream)
  const items = await fetchUserCartItemsUpstream(user.id)
  const stockById = await getStockById(items.map(item => item.productId))

  return { items: items.filter(item => item.productId in stockById), stockById }
})
