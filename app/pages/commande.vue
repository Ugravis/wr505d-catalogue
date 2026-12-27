<script setup lang="ts">
import { CHECKOUT_STEPS, resolveCheckoutStep, type CheckoutStep, type PlacedOrder } from '#shared/checkout'
import CartContents from '@/components/CartContents.vue'
import CheckoutConfirmation from '@/components/checkout/CheckoutConfirmation.vue'
import CheckoutContactForm from '@/components/checkout/CheckoutContactForm.vue'
import CheckoutPayment from '@/components/checkout/CheckoutPayment.vue'
import CheckoutProgress from '@/components/checkout/CheckoutProgress.vue'
import { Button } from '@/components/ui/button'

const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const checkout = useCheckoutStore()

// The step depends on sessionStorage, so it is only known in the browser.
// Waiting for the end of hydration (not just mount) matters: useAsyncData with a
// default value skips its first fetch when it is set up while Nuxt is hydrating.
const isRestored = ref(false)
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
const stepLabel = computed(() => CHECKOUT_STEPS.find(({ id }) => id === step.value)?.label)

useSeoMeta({
  title: () => `Commande : ${stepLabel.value}`,
  description: 'Finalisez votre commande.',
  robots: 'noindex'
})

function goTo(etape: CheckoutStep, replace = false) {
  return navigateTo({ path: '/commande', query: { etape } }, { replace })
}

// Keeps the URL in line with the displayed step when a prerequisite is missing.
watch([isRestored, step, () => route.query.etape], async () => {
  if (!isRestored.value || route.query.etape === step.value) return
  await goTo(step.value, true)
})

const heading = useTemplateRef<HTMLHeadingElement>('heading')
watch(step, async () => {
  if (!isRestored.value) return
  await nextTick()
  heading.value?.focus()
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
  <div class="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8">
    <h1 class="text-2xl font-bold">Commande</h1>

    <p v-if="!isRestored" class="text-muted-foreground">Chargement de la commande...</p>

    <template v-else>
      <CheckoutProgress :current="step" />

      <section class="flex flex-col gap-6" aria-labelledby="checkout-step">
        <h2 id="checkout-step" ref="heading" tabindex="-1" class="text-xl font-semibold outline-none">
          {{ stepLabel }}
        </h2>

        <template v-if="step === 'panier'">
          <CartContents layout="page" />
          <div v-if="cart.itemCount > 0" class="flex justify-end">
            <Button @click="goTo(auth.status === 'authenticated' ? 'coordonnees' : 'connexion')">Continuer</Button>
          </div>
        </template>

        <div v-else-if="step === 'connexion'" class="flex max-w-sm flex-col gap-4">
          <LoginForm @success="goTo('coordonnees', true)" />
          <Button variant="outline" class="self-start" @click="goTo('panier')">Retour</Button>
        </div>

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
      </section>
    </template>
  </div>
</template>
