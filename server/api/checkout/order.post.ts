import { orderSchema, type OrderConfirmation } from '#shared/checkout'

/**
 * `POST /api/checkout/order`: validates the order again server-side, then forwards
 * only the user id and products to DummyJSON (contact details never leave the BFF).
 */
export default defineEventHandler(async (event): Promise<OrderConfirmation> => {
  const user = await withSession(event, fetchMeUpstream)
  const order = orderSchema.safeParse(await readBody<unknown>(event))

  if (!order.success) {
    throw createError({ statusCode: 400, statusMessage: 'Commande invalide' })
  }

  const { items } = order.data
  const stockById = await getStockById(items.map(item => item.productId))

  if (items.some(item => item.quantity > (stockById[item.productId] ?? 0))) {
    throw createError({ statusCode: 409, statusMessage: 'Stock insuffisant' })
  }

  const { id } = await addCartUpstream(user.id, items)
  return { orderId: id }
})
