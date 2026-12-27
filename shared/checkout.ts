import { z } from 'zod'

export const CHECKOUT_STEPS = [
  { id: 'panier', label: 'Panier' },
  { id: 'connexion', label: 'Connexion' },
  { id: 'coordonnees', label: 'Coordonnées' },
  { id: 'paiement', label: 'Livraison et paiement' },
  { id: 'confirmation', label: 'Confirmation' }
] as const

export type CheckoutStep = (typeof CHECKOUT_STEPS)[number]['id']

export function isCheckoutStep(value: unknown): value is CheckoutStep {
  return CHECKOUT_STEPS.some(step => step.id === value)
}

export function getCheckoutStepLabel(step: CheckoutStep): string {
  return CHECKOUT_STEPS.find(({ id }) => id === step)!.label
}

/** Page title of a step, e.g. "Étape 3 sur 5 – Coordonnées · ChampaShop". */
export function getCheckoutPageTitle(step: CheckoutStep): string {
  const position = CHECKOUT_STEPS.findIndex(({ id }) => id === step) + 1
  return `Étape ${position} sur ${CHECKOUT_STEPS.length} – ${getCheckoutStepLabel(step)} · ChampaShop`
}

export interface CheckoutProgress {
  hasItems: boolean
  isAuthenticated: boolean
  hasValidContact: boolean
  hasOrder: boolean
}

/** Closest step to the requested one whose prerequisites are met. */
export function resolveCheckoutStep(requested: unknown, progress: CheckoutProgress): CheckoutStep {
  const step = isCheckoutStep(requested) ? requested : 'panier'

  if (step === 'confirmation' && progress.hasOrder) return 'confirmation'
  if (step === 'panier' || !progress.hasItems) return 'panier'
  if (!progress.isAuthenticated) return 'connexion'
  if (step === 'connexion' || step === 'coordonnees' || !progress.hasValidContact) return 'coordonnees'
  return 'paiement'
}

/** French numbers (0X XX XX XX XX) or international ones (+…), once separators are removed. */
const PHONE_PATTERN = /^(?:0[1-9]\d{8}|\+[1-9]\d{7,14})$/

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Saisissez votre nom.').max(100, 'Le nom ne peut pas dépasser 100 caractères.'),
  address: z.string().trim().min(5, 'Saisissez votre adresse.').max(200, 'L\'adresse ne peut pas dépasser 200 caractères.'),
  postalCode: z.string().trim().regex(/^\d{5}$/, 'Le code postal doit comporter 5 chiffres.'),
  city: z.string().trim().min(2, 'Saisissez votre ville.').max(100, 'La ville ne peut pas dépasser 100 caractères.'),
  phone: z.string().trim().refine(
    value => PHONE_PATTERN.test(value.replace(/[\s.()-]/g, '')),
    'Saisissez un numéro valide, par exemple 06 12 34 56 78 ou +33 6 12 34 56 78.'
  )
})

export type CheckoutContact = z.infer<typeof contactSchema>
export type ContactErrors = Partial<Record<keyof CheckoutContact, string>>

/** First error message of each invalid field. */
export function getContactErrors(contact: CheckoutContact): ContactErrors {
  const result = contactSchema.safeParse(contact)
  if (result.success) return {}

  const { fieldErrors } = z.flattenError(result.error)
  return {
    fullName: fieldErrors.fullName?.[0],
    address: fieldErrors.address?.[0],
    postalCode: fieldErrors.postalCode?.[0],
    city: fieldErrors.city?.[0],
    phone: fieldErrors.phone?.[0]
  }
}

export const PAYMENT_METHODS = [
  { value: 'carte', label: 'Carte' },
  { value: 'virement', label: 'Virement' }
] as const

export const paymentMethodSchema = z.enum(['carte', 'virement'], { error: 'Choisissez un mode de paiement.' })
export type PaymentMethod = z.infer<typeof paymentMethodSchema>

export const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive()
  })).min(1).max(200).refine(
    items => new Set(items.map(item => item.productId)).size === items.length,
    'Produit en double.'
  ),
  contact: contactSchema,
  paymentMethod: paymentMethodSchema
})

export type OrderRequest = z.infer<typeof orderSchema>

export interface OrderConfirmation {
  orderId: number
}

/** Order kept to display the confirmation step. */
export interface PlacedOrder extends OrderConfirmation {
  totalCents: number
  paymentMethod: PaymentMethod
}

export function emptyContact(): CheckoutContact {
  return { fullName: '', address: '', postalCode: '', city: '', phone: '' }
}

export const CHECKOUT_STORAGE_KEY = 'checkout'

const checkoutStateSchema = z.object({
  contact: z.object({
    fullName: z.string(),
    address: z.string(),
    postalCode: z.string(),
    city: z.string(),
    phone: z.string()
  }),
  contactOwnerId: z.number().nullable(),
  paymentMethod: paymentMethodSchema.nullable(),
  placedOrder: z.object({
    orderId: z.number(),
    totalCents: z.number(),
    paymentMethod: paymentMethodSchema
  }).nullable()
})

export type CheckoutState = z.infer<typeof checkoutStateSchema>

/** Parses the stored checkout state; anything malformed yields null. */
export function parseCheckoutState(raw: string | null): CheckoutState | null {
  if (raw === null) return null
  try {
    return checkoutStateSchema.safeParse(JSON.parse(raw)).data ?? null
  } catch {
    return null
  }
}
