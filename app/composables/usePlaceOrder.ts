import type { OrderConfirmation, OrderRequest } from '#shared/checkout'
import { hasStatusCode } from '#shared/errors'

export type PlaceOrderResult =
  | { success: true, orderId: number }
  | { success: false, message: string }

export function usePlaceOrder() {
  const auth = useAuthStore()
  const api = useApiFetch()
  const { notify } = useCartNotice()
  const pending = ref(false)

  async function placeOrder(order: OrderRequest): Promise<PlaceOrderResult> {
    pending.value = true
    try {
      const { orderId } = await api<OrderConfirmation>('/api/checkout/order', { method: 'POST', body: order })
      return { success: true, orderId }
    } catch (error) {
      if (hasStatusCode(error, 401)) {
        // Sends the visitor back to the login step (their input is kept), where
        // only the site-wide notice is still visible.
        const message = 'Votre session a expiré, reconnectez-vous.'
        auth.expireSession()
        notify(message)
        return { success: false, message }
      }
      return {
        success: false,
        message: hasStatusCode(error, 409)
          ? 'Un article de votre panier n\'est plus disponible dans la quantité demandée.'
          : 'La commande n\'a pas pu être envoyée, réessayez.'
      }
    } finally {
      pending.value = false
    }
  }

  return { pending, placeOrder }
}
