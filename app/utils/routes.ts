/** Matches the checkout funnel, with or without a step in the query. */
export function isCheckoutPath(path: unknown): boolean {
  return typeof path === 'string' && /^\/commande(?:\?|$)/.test(path)
}

/** Matches a product page, not the catalogue. */
export function isProductPath(path: string): boolean {
  return /^\/produits\/[^/]+/.test(path)
}
