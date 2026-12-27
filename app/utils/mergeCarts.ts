import type { CartItem } from '#shared/cart'

/**
 * Merges the guest cart with the account cart: guest items first, then the
 * account's own. A product on both sides keeps the larger quantity. Quantities
 * are capped to the stock when it is known; out-of-stock products are dropped.
 */
export function mergeCarts(guest: CartItem[], account: CartItem[], stockById: Record<number, number>): CartItem[] {
  const quantities = new Map<number, number>()
  for (const { productId, quantity } of [...guest, ...account]) {
    quantities.set(productId, Math.max(quantity, quantities.get(productId) ?? 0))
  }

  return [...quantities]
    .map(([productId, quantity]) => ({ productId, quantity: Math.min(quantity, stockById[productId] ?? quantity) }))
    .filter(item => item.quantity > 0)
}

/** French summary of what the merge changed in the guest cart, or null if nothing did. */
export function getMergeMessage(guest: CartItem[], merged: CartItem[]): string | null {
  const guestQuantities = new Map(guest.map(item => [item.productId, item.quantity]))
  const added = merged.filter(item => !guestQuantities.has(item.productId)).length
  const increased = merged.filter(item => item.quantity > (guestQuantities.get(item.productId) ?? Infinity)).length

  const sentences: string[] = []
  if (added > 0) {
    sentences.push(added === 1
      ? '1 article de votre compte a été ajouté à votre panier.'
      : `${added} articles de votre compte ont été ajoutés à votre panier.`)
  }
  if (increased > 0) {
    sentences.push(increased === 1
      ? 'La quantité de 1 article a été augmentée.'
      : `Les quantités de ${increased} articles ont été augmentées.`)
  }
  return sentences.length > 0 ? sentences.join(' ') : null
}
