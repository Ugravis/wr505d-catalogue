<script setup lang="ts">
import { resolveCheckoutStep, type CheckoutStep, type PlacedOrder } from '#shared/checkout'
import CartContents from '@/components/CartContents.vue'
import CheckoutConfirmation from '@/components/checkout/CheckoutConfirmation.vue'
import CheckoutContactForm from '@/components/checkout/CheckoutContactForm.vue'
import CheckoutPayment from '@/components/checkout/CheckoutPayment.vue'
import CheckoutStepHeader from '@/components/checkout/CheckoutStepHeader.vue'
import { Button } from '@/components/ui/button'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const checkout = useCheckoutStore()

// The step depends on sessionStorage, so it is only known in the browser.
// Waiting for the end of hydration (not just mount) matters: useAsyncData with a
// default value skips its first fetch when it is set up while Nuxt is hydrating.
const isRestored = ref(false)
const isFullPageLoad = Boolean(useNuxtApp().isHydrating)
onNuxtReady(() => {
  checkout.restore()
  isRestored.value = true
})

const step = computed<CheckoutStep>(() => resolveCheckoutStep(route.query.etape, {
  hasItems: cart.itemCount > 0,
  isAuthenticated: auth.status === 'authenticated',
  hasValidContact: checkout.hasValidContact,
  hasOrder: checkout.placedOrder !== null
}))

useSeoMeta({
  // Replaced by the title of the step once it is known.
  title: 'Commande · ChampaShop',
  description: 'Finalisez votre commande.',
  robots: 'noindex'
})

function goTo(etape: CheckoutStep, replace = false) {
  return navigateTo({ path: '/commande', query: { etape } }, { replace })
}

// Keeps the URL in line with the displayed step when a prerequisite is missing.
watch([isRestored, step, () => route.query.etape], async () => {
  if (!isRestored.value) return
  if (step.value === 'connexion') {
    // Session expired: log in again, then resume at the same step.
    await navigateTo({ path: '/connexion', query: { redirect: route.fullPath } })
    return
  }
  if (route.query.etape === step.value) return
  await goTo(step.value, true)
})

// The input is only cleared once on the confirmation step: clearing it earlier
// would invalidate the payment step and send the visitor back to the form.
async function finishOrder(order: PlacedOrder) {
  checkout.placedOrder = order
  await goTo('confirmation', true)
  checkout.clearInput()
  cart.clear()
  cart.applyPromoCode('')
}
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-2">
    <template v-if="!isRestored">
      <h1 class="text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)]">Commande</h1>
      <p class="mt-4 text-muted-foreground">Chargement de la commande...</p>
    </template>

    <template v-else-if="step !== 'connexion'">
      <CheckoutStepHeader :step="step" :focus-on-mount="!isFullPageLoad" />

      <div class="mt-5 md:mt-8">
        <CartContents v-if="step === 'panier'" layout="page">
          <template #action>
            <Button size="lg" class="w-full" @click="goTo('coordonnees')">Continuer</Button>
          </template>
        </CartContents>

        <CheckoutContactForm
          v-else-if="step === 'coordonnees'"
          @back="goTo('panier')"
          @next="goTo('paiement')"
        />

        <CheckoutPayment
          v-else-if="step === 'paiement'"
          @back="goTo('coordonnees')"
          @placed="finishOrder"
        />

        <CheckoutConfirmation v-else-if="checkout.placedOrder" :order="checkout.placedOrder" />
      </div>
    </template>
  </div>
</template>
