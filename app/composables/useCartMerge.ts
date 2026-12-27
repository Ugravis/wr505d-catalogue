import type { AccountCart } from '#shared/cart'
import { getMergeMessage, mergeCarts } from '@/utils/mergeCarts'

export function useCartMerge() {
  const cart = useCartStore()
  const api = useApiFetch()
  const { notify } = useCartNotice()

  /** Merges the account cart into the guest cart. Never throws: a failure must not block the login. */
  async function mergeAccountCart(): Promise<void> {
    try {
      const account = await api<AccountCart>('/api/cart/account')
      const guest = cart.items
      const merged = mergeCarts(guest, account.items, account.stockById)
      const result = cart.replaceItems(merged)
      notify(result.success ? getMergeMessage(guest, merged) : result.message)
    } catch {
      notify('Le panier de votre compte n\'a pas pu être récupéré.')
    }
  }

  return { mergeAccountCart }
}
