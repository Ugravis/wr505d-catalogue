import { describe, expect, it } from 'vitest'
import { isCheckoutPath, isProductPath } from '../../app/utils/routes'

describe('isCheckoutPath', () => {
  it.each(['/commande', '/commande?etape=paiement'])('accepts %s', (path) => {
    expect(isCheckoutPath(path)).toBe(true)
  })

  it.each(['/commandes', '/compte', undefined, ['/commande']])('rejects %s', (path) => {
    expect(isCheckoutPath(path)).toBe(false)
  })
})

describe('isProductPath', () => {
  it('only accepts the page of a product', () => {
    expect(isProductPath('/produits/12')).toBe(true)
    expect(isProductPath('/produits')).toBe(false)
    expect(isProductPath('/produits/')).toBe(false)
  })
})
