import { defineStore } from 'pinia'
import {
  CHECKOUT_STORAGE_KEY,
  contactSchema,
  emptyContact,
  parseCheckoutState,
  type CheckoutContact,
  type CheckoutState,
  type PaymentMethod,
  type PlacedOrder
} from '#shared/checkout'

/**
 * Checkout input, kept in sessionStorage: it survives navigation and reloads,
 * disappears with the tab, and is never sent along with requests like a cookie.
 */
export const useCheckoutStore = defineStore('checkout', () => {
  const contact = ref<CheckoutContact>(emptyContact())
  /** User the contact details were prefilled for, so another account never inherits them. */
  const contactOwnerId = ref<number | null>(null)
  const paymentMethod = ref<PaymentMethod | null>(null)
  const placedOrder = ref<PlacedOrder | null>(null)

  const hasValidContact = computed(() => contactSchema.safeParse(contact.value).success)

  let isPersisting = false

  /**
   * Restores the stored input, then keeps the storage up to date. Client only.
   * Persisting must not start any earlier: Pinia assigns the (blank) SSR state
   * right after setup, which would overwrite the stored input.
   */
  function restore(): void {
    readStorage()
    if (isPersisting) return
    isPersisting = true
    watch([contact, contactOwnerId, paymentMethod, placedOrder], persist, { deep: true, flush: 'sync' })
  }

  function readStorage(): void {
    let stored: CheckoutState | null = null
    try {
      stored = parseCheckoutState(sessionStorage.getItem(CHECKOUT_STORAGE_KEY))
    } catch {
      // Storage blocked by the browser: keep the in-memory state.
    }
    if (!stored) return

    contact.value = stored.contact
    contactOwnerId.value = stored.contactOwnerId
    paymentMethod.value = stored.paymentMethod
    placedOrder.value = stored.placedOrder
  }

  function persist(): void {
    const state: CheckoutState = {
      contact: contact.value,
      contactOwnerId: contactOwnerId.value,
      paymentMethod: paymentMethod.value,
      placedOrder: placedOrder.value
    }
    try {
      sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage blocked or full: the in-memory state still covers navigation.
    }
  }

  /** Fills the fields still empty, without overwriting what the user typed meanwhile. */
  function prefillContact(values: CheckoutContact): void {
    const current = contact.value
    contact.value = {
      fullName: current.fullName || values.fullName,
      address: current.address || values.address,
      postalCode: current.postalCode || values.postalCode,
      city: current.city || values.city,
      phone: current.phone || values.phone
    }
  }

  /** Starts blank contact details for a user. */
  function claimContact(userId: number): void {
    contact.value = emptyContact()
    contactOwnerId.value = userId
  }

  /** Forgets the personal details and payment choice, but not the placed order. */
  function clearInput(): void {
    contact.value = emptyContact()
    contactOwnerId.value = null
    paymentMethod.value = null
  }

  function reset(): void {
    clearInput()
    placedOrder.value = null
    try {
      sessionStorage.removeItem(CHECKOUT_STORAGE_KEY)
    } catch {
      // Storage blocked by the browser: nothing was stored.
    }
  }

  return {
    contact,
    contactOwnerId,
    paymentMethod,
    placedOrder,
    hasValidContact,
    restore,
    prefillContact,
    claimContact,
    clearInput,
    reset
  }
})
