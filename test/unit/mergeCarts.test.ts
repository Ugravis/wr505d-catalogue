import { describe, expect, it } from 'vitest'
import { getMergeMessage, mergeCarts } from '../../app/utils/mergeCarts'

describe('mergeCarts', () => {
  it('keeps the larger quantity, whichever side it comes from', () => {
    const guest = [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 5 }]
    const account = [{ productId: 1, quantity: 4 }, { productId: 2, quantity: 3 }]

    expect(mergeCarts(guest, account, { 1: 10, 2: 10 })).toEqual([
      { productId: 1, quantity: 4 },
      { productId: 2, quantity: 5 }
    ])
  })

  it('caps the quantity to the stock', () => {
    expect(mergeCarts([{ productId: 1, quantity: 2 }], [{ productId: 1, quantity: 8 }], { 1: 5 }))
      .toEqual([{ productId: 1, quantity: 5 }])
  })

  it('keeps products present on one side only, guest items first', () => {
    expect(mergeCarts([{ productId: 9, quantity: 1 }], [{ productId: 3, quantity: 2 }], { 3: 10, 9: 10 }))
      .toEqual([{ productId: 9, quantity: 1 }, { productId: 3, quantity: 2 }])
  })

  it('keeps the quantity as is when the stock is unknown', () => {
    expect(mergeCarts([{ productId: 1, quantity: 3 }], [], {})).toEqual([{ productId: 1, quantity: 3 }])
  })

  it('drops out-of-stock products', () => {
    expect(mergeCarts([], [{ productId: 1, quantity: 3 }], { 1: 0 })).toEqual([])
  })

  it('handles empty carts and does not mutate its inputs', () => {
    const guest = [{ productId: 1, quantity: 1 }]
    const account = [{ productId: 1, quantity: 2 }]
    mergeCarts(guest, account, { 1: 10 })

    expect(guest).toEqual([{ productId: 1, quantity: 1 }])
    expect(account).toEqual([{ productId: 1, quantity: 2 }])
    expect(mergeCarts([], [], {})).toEqual([])
  })
})

describe('getMergeMessage', () => {
  const guest = [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 1 }]

  it('counts distinct added products, not units', () => {
    const merged = [...guest, { productId: 3, quantity: 4 }, { productId: 4, quantity: 1 }]
    expect(getMergeMessage(guest, merged)).toBe('2 articles de votre compte ont été ajoutés à votre panier.')
  })

  it('uses the singular', () => {
    expect(getMergeMessage(guest, [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }, { productId: 3, quantity: 1 }]))
      .toBe('1 article de votre compte a été ajouté à votre panier. La quantité de 1 article a été augmentée.')
  })

  it('reports increased quantities', () => {
    expect(getMergeMessage(guest, [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 3 }]))
      .toBe('Les quantités de 2 articles ont été augmentées.')
  })

  it('returns null when nothing changed', () => {
    expect(getMergeMessage(guest, guest)).toBeNull()
  })
})
