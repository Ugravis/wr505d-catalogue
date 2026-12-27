import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'
import { CHECKOUT_STORAGE_KEY, emptyContact } from '#shared/checkout'
import { useCartMerge } from '~/composables/useCartMerge'
import { useCartNotice } from '~/composables/useCartNotice'
import { useCartStore } from '~/stores/cart'
import { useCheckoutStore } from '~/stores/checkout'

const PROFILE = { fullName: 'Emily Johnson', address: '626 Main Street', postalCode: '29112', city: 'Phoenix', phone: '+81 965-431-3024' }

async function withSetup<T>(setup: () => T): Promise<T> {
  let result!: T
  await mountSuspended(defineComponent({
    setup() {
      result = setup()
      return () => null
    }
  }))
  return result
}

describe('useCheckoutStore', () => {
  beforeEach(async () => {
    const checkout = await withSetup(() => useCheckoutStore())
    checkout.reset()
  })

  it('prefills only the fields still empty', async () => {
    const checkout = await withSetup(() => useCheckoutStore())
    checkout.claimContact(1)
    checkout.contact.city = 'Troyes'

    checkout.prefillContact(PROFILE)

    expect(checkout.contact).toEqual({ ...PROFILE, city: 'Troyes' })
    expect(checkout.hasValidContact).toBe(true)
  })

  it('does not overwrite the stored input before restoring it', async () => {
    const stored = JSON.stringify({ contact: PROFILE, contactOwnerId: 1, paymentMethod: null, placedOrder: null })
    sessionStorage.setItem(CHECKOUT_STORAGE_KEY, stored)
    const checkout = await withSetup(() => useCheckoutStore())

    // Same as Pinia assigning the blank SSR state during hydration.
    checkout.contact = emptyContact()
    checkout.restore()

    expect(checkout.contact).toEqual(PROFILE)
  })

  it('restores the input after a reload', async () => {
    const checkout = await withSetup(() => useCheckoutStore())
    checkout.restore()
    checkout.contact.city = 'Troyes'
    const stored = sessionStorage.getItem(CHECKOUT_STORAGE_KEY)
    checkout.reset()
    sessionStorage.setItem(CHECKOUT_STORAGE_KEY, stored ?? '')

    checkout.restore()

    expect(checkout.contact.city).toBe('Troyes')
  })

  it('leaves no personal data behind on reset', async () => {
    const checkout = await withSetup(() => useCheckoutStore())
    checkout.claimContact(1)
    checkout.prefillContact(PROFILE)

    checkout.reset()

    expect(checkout.contact).toEqual(emptyContact())
    expect(sessionStorage.getItem(CHECKOUT_STORAGE_KEY)).toBeNull()
  })
})

describe('useCartMerge', () => {
  async function setup() {
    const context = await withSetup(() => ({ cart: useCartStore(), notice: useCartNotice(), ...useCartMerge() }))
    context.cart.clear()
    context.notice.dismiss()
    return context
  }

  it('merges the account cart and announces the result', async () => {
    registerEndpoint('/api/cart/account', () => ({
      items: [{ productId: 1, quantity: 9 }, { productId: 2, quantity: 1 }],
      stockById: { 1: 5, 2: 10 }
    }))
    const { cart, notice, mergeAccountCart } = await setup()
    cart.addItem(1, 5, 2)

    await mergeAccountCart()

    expect(cart.items).toEqual([{ productId: 1, quantity: 5 }, { productId: 2, quantity: 1 }])
    expect(notice.message.value).toBe('1 article de votre compte a été ajouté à votre panier. La quantité de 1 article a été augmentée.')
  })

  it('keeps the guest cart when the account cart cannot be read', async () => {
    registerEndpoint('/api/cart/account', () => {
      throw createError({ statusCode: 502 })
    })
    const { cart, notice, mergeAccountCart } = await setup()
    cart.addItem(1, 5, 2)

    await mergeAccountCart()

    expect(cart.items).toEqual([{ productId: 1, quantity: 2 }])
    expect(notice.message.value).toBe('Le panier de votre compte n\'a pas pu être récupéré.')
  })
})
