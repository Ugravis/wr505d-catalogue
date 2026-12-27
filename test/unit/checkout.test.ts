import { describe, expect, it } from 'vitest'
import {
  emptyContact,
  getCheckoutPageTitle,
  getContactErrors,
  orderSchema,
  parseCheckoutState,
  resolveCheckoutStep,
  type CheckoutProgress
} from '../../shared/checkout'

const CONTACT = { fullName: 'Emily Johnson', address: '626 Main Street', postalCode: '29112', city: 'Phoenix', phone: '+81 965-431-3024' }
const READY: CheckoutProgress = { hasItems: true, isAuthenticated: true, hasValidContact: true, hasOrder: false }

describe('resolveCheckoutStep', () => {
  it.each([
    ['falls back to the cart for an unknown step', 'inconnue', READY, 'panier'],
    ['falls back to the cart when it is empty', 'paiement', { ...READY, hasItems: false }, 'panier'],
    ['asks guests to log in', 'coordonnees', { ...READY, isAuthenticated: false }, 'connexion'],
    ['skips the login step once authenticated', 'connexion', READY, 'coordonnees'],
    ['requires valid contact details before payment', 'paiement', { ...READY, hasValidContact: false }, 'coordonnees'],
    ['allows payment when everything is ready', 'paiement', READY, 'paiement'],
    ['refuses the confirmation without an order', 'confirmation', READY, 'paiement'],
    ['shows the confirmation with an emptied cart', 'confirmation', { ...READY, hasItems: false, hasOrder: true }, 'confirmation']
  ])('%s', (_label, requested, progress, expected) => {
    expect(resolveCheckoutStep(requested, progress)).toBe(expected)
  })
})

describe('getCheckoutPageTitle', () => {
  it('gives the position and the label of the step', () => {
    expect(getCheckoutPageTitle('coordonnees')).toBe('Étape 3 sur 5 – Coordonnées · ChampaShop')
  })
})

describe('getContactErrors', () => {
  it('accepts the details prefilled from /auth/me', () => {
    expect(getContactErrors(CONTACT)).toEqual({})
  })

  it('reports every empty field in French', () => {
    expect(getContactErrors(emptyContact())).toEqual({
      fullName: 'Saisissez votre nom.',
      address: 'Saisissez votre adresse.',
      postalCode: 'Le code postal doit comporter 5 chiffres.',
      city: 'Saisissez votre ville.',
      phone: 'Saisissez un numéro valide, par exemple 06 12 34 56 78 ou +33 6 12 34 56 78.'
    })
  })

  it.each(['1000', '100000', '10A00'])('rejects the postal code %s', (postalCode) => {
    expect(getContactErrors({ ...CONTACT, postalCode }).postalCode).toBeDefined()
  })

  it.each([['06 12 34 56 78', true], ['+33 6 12 34 56 78', true], ['06 12 34', false], ['abcdefghij', false]])(
    'validates the phone number %s: %s', (phone, isValid) => {
      expect(getContactErrors({ ...CONTACT, phone }).phone === undefined).toBe(isValid)
    }
  )
})

describe('orderSchema', () => {
  const order = { items: [{ productId: 1, quantity: 2 }], contact: CONTACT, paymentMethod: 'carte' }

  it('accepts a complete order', () => {
    expect(orderSchema.safeParse(order).success).toBe(true)
  })

  it.each([
    ['an empty cart', { ...order, items: [] }],
    ['a duplicated product', { ...order, items: [...order.items, ...order.items] }],
    ['a negative quantity', { ...order, items: [{ productId: 1, quantity: -1 }] }],
    ['an unknown payment method', { ...order, paymentMethod: 'cheque' }]
  ])('rejects %s', (_label, value) => {
    expect(orderSchema.safeParse(value).success).toBe(false)
  })
})

describe('parseCheckoutState', () => {
  const state = { contact: CONTACT, contactOwnerId: 1, paymentMethod: 'carte', placedOrder: null }

  it('reads back a stored state', () => {
    expect(parseCheckoutState(JSON.stringify(state))).toEqual(state)
  })

  it.each([[null], ['{'], ['{}'], [JSON.stringify({ ...state, contact: { fullName: 3 } })]])('ignores %s', (raw) => {
    expect(parseCheckoutState(raw)).toBeNull()
  })
})
