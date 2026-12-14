import { describe, expect, it } from 'vitest'
import { CART_COOKIE_PAYLOAD_LIMIT, decodeCartCookie, decodePromoCookie, fitsInCookie, getCartPayloadSize, type CartItem } from '../../shared/cart'

describe('getCartPayloadSize / fitsInCookie', () => {
  it('computes the byte size of the serialized cart', () => {
    const items: CartItem[] = [{ productId: 1, quantity: 2 }]
    expect(getCartPayloadSize(items)).toBe(JSON.stringify(items).length)
  })

  it('fits a reasonably sized cart within the cookie limit', () => {
    const items: CartItem[] = Array.from({ length: 20 }, (_, i) => ({ productId: i + 1, quantity: 3 }))
    expect(fitsInCookie(items)).toBe(true)
  })

  it('rejects a cart whose payload exceeds the cookie limit', () => {
    const items: CartItem[] = Array.from({ length: 1000 }, (_, i) => ({ productId: i + 1, quantity: 99 }))
    expect(getCartPayloadSize(items)).toBeGreaterThan(CART_COOKIE_PAYLOAD_LIMIT)
    expect(fitsInCookie(items)).toBe(false)
  })
})

describe('decodeCartCookie', () => {
  const encode = (value: unknown) => encodeURIComponent(JSON.stringify(value))

  it('decodes a valid cart', () => {
    const items: CartItem[] = [{ productId: 1, quantity: 2 }]
    expect(decodeCartCookie(encode(items))).toEqual(items)
  })

  it.each([
    ['an object', encode({ id: 1 })],
    ['a number', '42'],
    ['plain text', 'abc'],
    ['malformed URI encoding', '%E0%A4%A'],
    ['null', 'null']
  ])('falls back to an empty cart when the cookie holds %s', (_label, raw) => {
    expect(decodeCartCookie(raw)).toEqual([])
  })

  it('drops malformed items and keeps valid ones', () => {
    const raw = encode([{ productId: 1, quantity: 2 }, { foo: 1 }, { productId: 2, quantity: -1 }, { productId: '3', quantity: 1 }])
    expect(decodeCartCookie(raw)).toEqual([{ productId: 1, quantity: 2 }])
  })
})

describe('decodePromoCookie', () => {
  it('always returns a string', () => {
    expect(decodePromoCookie('42')).toBe('42')
    expect(decodePromoCookie(encodeURIComponent('PROMO 10'))).toBe('PROMO 10')
  })

  it('returns an empty string on malformed URI encoding', () => {
    expect(decodePromoCookie('%E0%A4%A')).toBe('')
  })
})
