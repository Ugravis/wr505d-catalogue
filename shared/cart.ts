export const CART_COOKIE_NAME = 'cart'
export const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 jours
export const CART_PROMO_COOKIE_NAME = 'cart-promo'

/** Limite réelle des cookies côté navigateur. */
const CART_COOKIE_MAX_BYTES = 4096
/** Marge de sécurité pour le nom du cookie et ses attributs (path, max-age, etc.). */
const CART_COOKIE_SAFETY_MARGIN = 200
export const CART_COOKIE_PAYLOAD_LIMIT = CART_COOKIE_MAX_BYTES - CART_COOKIE_SAFETY_MARGIN

export interface CartItem {
  productId: number
  quantity: number
}

/** Cart saved on the account, with the stock DummyJSON carts lack (BFF `/api/cart/account`). */
export interface AccountCart {
  items: CartItem[]
  stockById: Record<number, number>
}

export type CartActionResult = { success: true } | { success: false, message: string }

export function getCartPayloadSize(items: CartItem[]): number {
  return new TextEncoder().encode(JSON.stringify(items)).length
}

export function fitsInCookie(items: CartItem[]): boolean {
  return getCartPayloadSize(items) <= CART_COOKIE_PAYLOAD_LIMIT
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

export function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const { productId, quantity } = value as Record<string, unknown>
  return isPositiveInteger(productId) && isPositiveInteger(quantity)
}

/** Keeps only well-formed cart items; anything else yields an empty cart. */
export function sanitizeCartItems(value: unknown): CartItem[] {
  return Array.isArray(value) ? value.filter(isCartItem) : []
}

function safeDecodeURIComponent(raw: string): string | null {
  try {
    return decodeURIComponent(raw)
  } catch {
    return null
  }
}

/**
 * Decodes the cart cookie defensively: cookies are scoped by host, not port,
 * so another app on localhost may have set a `cart` cookie with another shape.
 */
export function decodeCartCookie(raw: string): CartItem[] {
  const decoded = safeDecodeURIComponent(raw)
  if (decoded === null) return []

  try {
    return sanitizeCartItems(JSON.parse(decoded))
  } catch {
    return []
  }
}

/** Decodes the promo code cookie as a plain string (never a parsed number/object). */
export function decodePromoCookie(raw: string): string {
  return safeDecodeURIComponent(raw) ?? ''
}
