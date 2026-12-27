<script setup lang="ts">
import { ArrowLeft, ChevronDown } from '@lucide/vue'
import { orderSchema, PAYMENT_METHODS, paymentMethodSchema, type PlacedOrder } from '#shared/checkout'
import FormErrorSummary from '@/components/FormErrorSummary.vue'
import LiveAlert from '@/components/LiveAlert.vue'
import MobileActionBar from '@/components/MobileActionBar.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/utils/formatPrice'

const emit = defineEmits<{ back: [], placed: [order: PlacedOrder] }>()

const cart = useCartStore()
const checkout = useCheckoutStore()
const { lines, pending: linesPending } = useCartItems()
const summary = useCartSummary(lines, toRef(cart, 'promoCode'))
const { pending: orderPending, placeOrder } = usePlaceOrder()

/** The total is only right once every cart line is loaded with its price and category. */
const isCartLoaded = computed(() => !linesPending.value && lines.value.length === cart.items.length)
const hasUnavailableLine = computed(() => isCartLoaded.value && lines.value.some(line => line.status !== 'ok'))

const paymentError = ref('')
const summaryErrors = computed(() => paymentError.value
  ? [{ fieldId: `payment-${PAYMENT_METHODS[0].value}`, message: paymentError.value }]
  : [])
const errorSummary = useTemplateRef('errorSummary')
const orderError = ref('')
const isRecapOpen = ref(false)

async function submit() {
  if (orderPending.value || !isCartLoaded.value || hasUnavailableLine.value) return
  orderError.value = ''

  const payment = paymentMethodSchema.safeParse(checkout.paymentMethod)
  paymentError.value = payment.error?.issues[0]?.message ?? ''
  if (!payment.success) {
    await errorSummary.value?.focus()
    return
  }

  const order = orderSchema.safeParse({
    items: cart.items,
    contact: checkout.contact,
    paymentMethod: payment.data
  })
  if (!order.success) {
    orderError.value = 'Votre commande est incomplète, vérifiez votre panier et vos coordonnées.'
    return
  }

  const { totalCents } = summary.value
  const result = await placeOrder(order.data)
  if (!result.success) {
    orderError.value = result.message
    return
  }

  emit('placed', { orderId: result.orderId, totalCents, paymentMethod: payment.data })
}
</script>

<template>
  <form class="grid items-start gap-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14" novalidate @submit.prevent="submit">
    <FormErrorSummary ref="errorSummary" :errors="summaryErrors" class="md:col-span-2" />

    <div class="flex min-w-0 flex-col gap-7">
      <section class="flex flex-col gap-3">
        <h2 class="text-2xl">Livraison</h2>
        <p class="light-surface flex justify-between gap-4 rounded-3xl bg-sky p-4.5 font-semibold">
          <span>Livraison standard</span>
          <span v-if="isCartLoaded">
            {{ summary.shippingCents === 0 ? 'Offerte' : formatPriceCents(summary.shippingCents) }}
          </span>
        </p>
      </section>

      <fieldset
        role="radiogroup"
        class="flex flex-col gap-2"
        aria-labelledby="payment-legend"
        aria-required="true"
        :aria-invalid="Boolean(paymentError)"
        :aria-describedby="paymentError ? 'payment-hint payment-error' : 'payment-hint'"
      >
        <legend id="payment-legend" class="mb-3 font-heading text-2xl font-extrabold tracking-[-0.03em]">Paiement (obligatoire)</legend>
        <p id="payment-hint" class="mb-1 text-muted-foreground">
          Paiement fictif : aucun numéro n'est demandé et aucun montant n'est débité.
        </p>
        <label
          v-for="method in PAYMENT_METHODS"
          :key="method.value"
          :for="`payment-${method.value}`"
          class="flex cursor-pointer items-center gap-3 rounded-3xl border-[1.5px] border-input p-4.5 font-semibold has-[:checked]:border-primary has-[:checked]:bg-muted"
        >
          <input
            :id="`payment-${method.value}`"
            v-model="checkout.paymentMethod"
            type="radio"
            name="payment-method"
            class="size-5 accent-primary"
            :value="method.value"
            @change="paymentError = ''"
          >
          {{ method.label }}
        </label>
        <p v-if="paymentError" id="payment-error" class="font-semibold text-destructive">{{ paymentError }}</p>
      </fieldset>
    </div>

    <section class="flex flex-col light-surface rounded-[1.75rem] bg-petal p-5 md:rounded-[2.5rem] md:p-8" aria-labelledby="recap-title">
      <h2 id="recap-title" class="text-2xl max-md:sr-only">Récapitulatif</h2>
      <!-- Collapsed on mobile, where the total is enough to confirm; always open on desktop. -->
      <button
        type="button"
        class="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl text-left font-bold md:hidden"
        :aria-expanded="isRecapOpen"
        aria-controls="recap-details"
        @click="isRecapOpen = !isRecapOpen"
      >
        Récapitulatif
        <span class="flex items-center gap-2">
          <span v-if="isCartLoaded" class="font-heading text-2xl font-extrabold tracking-[-0.03em]">{{ formatPriceCents(summary.totalCents) }}</span>
          <ChevronDown class="size-5 transition-transform" :class="{ 'rotate-180': isRecapOpen }" aria-hidden="true" />
        </span>
      </button>

      <div id="recap-details" class="mt-4 flex flex-col gap-5" :class="{ 'max-md:hidden': !isRecapOpen }">
        <p v-if="!isCartLoaded" class="text-muted-foreground">Chargement du récapitulatif...</p>
        <template v-else>
          <ul class="flex flex-col gap-3">
            <li v-for="line in lines" :key="line.productId" class="flex items-center gap-3 font-semibold">
              <template v-if="line.status === 'ok'">
                <span class="grid size-14 shrink-0 place-items-center rounded-2xl bg-white p-1.5">
                  <img :src="line.product.thumbnail" alt="" width="44" height="44" class="size-full object-contain">
                </span>
                <span class="min-w-0 wrap-break-word">{{ line.quantity }} × {{ line.product.title }}</span>
              </template>
              <span v-else class="text-destructive">{{ line.quantity }} × article indisponible</span>
            </li>
          </ul>
          <CartTotals :summary="summary" />
        </template>
      </div>

      <Alert v-if="hasUnavailableLine" variant="destructive" class="mt-4">
        <AlertDescription>
          <p>
            Un article n'a pas pu être chargé.
            <NuxtLink :to="{ query: { etape: 'panier' } }" class="underline">Vérifiez votre panier</NuxtLink>
            avant de commander.
          </p>
        </AlertDescription>
      </Alert>
      <LiveAlert :message="orderError" class="[&>*]:mt-4" />
    </section>

    <MobileActionBar class="md:col-span-2 md:justify-between">
      <Button type="button" variant="outline" class="max-md:size-12 max-md:px-0" @click="emit('back')">
        <ArrowLeft class="size-5" aria-hidden="true" />
        <span class="max-md:sr-only">Retour</span>
      </Button>
      <!-- aria-disabled while sending: a disabled button would lose the focus. -->
      <Button
        type="submit"
        :disabled="!isCartLoaded || hasUnavailableLine"
        :aria-disabled="orderPending"
        class="max-md:flex-1 max-md:px-4 aria-disabled:opacity-50"
      >
        {{ orderPending ? 'Envoi...' : 'Confirmer la commande' }}
      </Button>
    </MobileActionBar>
  </form>
</template>
