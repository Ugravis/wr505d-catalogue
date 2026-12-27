import type { CheckoutContact } from '#shared/checkout'

/** `GET /api/checkout/contact`: contact details from `/auth/me`, used to prefill the checkout form. */
export default defineEventHandler((event): Promise<CheckoutContact> => withSession(event, fetchContactUpstream))
