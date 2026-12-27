/** ISO 4217 code of every price of the shop. */
export const CURRENCY = 'EUR'

const priceFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: CURRENCY })

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

export function formatPriceCents(cents: number): string {
  return formatPrice(cents / 100)
}
