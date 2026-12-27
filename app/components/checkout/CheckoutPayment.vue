<script setup lang="ts">
import { orderSchema, PAYMENT_METHODS, paymentMethodSchema, type PlacedOrder } from '#shared/checkout'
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
const orderError = ref('')

async function submit() {
  if (orderPending.value || !isCartLoaded.value || hasUnavailableLine.value) return
  orderError.value = ''

  const payment = paymentMethodSchema.safeParse(checkout.paymentMethod)
  paymentError.value = payment.error?.issues[0]?.message ?? ''
  if (!payment.success) {
    document.getElementById(`payment-${PAYMENT_METHODS[0].value}`)?.focus()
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
  <form class="grid gap-8 md:grid-cols-2" novalidate @submit.prevent="submit">
    <div class="flex flex-col gap-6">
      <section class="flex flex-col gap-2">
        <h3 class="font-medium">Livraison</h3>
        <p class="flex justify-between rounded-lg border p-4 text-sm">
          <span>Livraison standard</span>
          <span v-if="isCartLoaded">
            {{ summary.shippingCents === 0 ? 'Offerte' : formatPriceCents(summary.shippingCents) }}
          </span>
        </p>
      </section>

      <fieldset class="flex flex-col gap-2" :aria-describedby="paymentError ? 'payment-error' : 'payment-hint'">
        <legend class="mb-2 font-medium">Paiement</legend>
        <p id="payment-hint" class="text-sm text-muted-foreground">
          Paiement fictif : aucun numéro n'est demandé et aucun montant n'est débité.
        </p>
        <label
          v-for="method in PAYMENT_METHODS"
          :key="method.value"
          :for="`payment-${method.value}`"
          class="flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm has-[:checked]:border-primary"
        >
          <input
            :id="`payment-${method.value}`"
            v-model="checkout.paymentMethod"
            type="radio"
            name="payment-method"
            class="accent-primary"
            :value="method.value"
            @change="paymentError = ''"
          >
          {{ method.label }}
        </label>
        <p v-if="paymentError" id="payment-error" class="text-sm text-destructive">{{ paymentError }}</p>
      </fieldset>
    </div>

    <section class="flex flex-col gap-4">
      <h3 class="font-medium">Récapitulatif</h3>
      <p v-if="!isCartLoaded" class="text-sm text-muted-foreground">Chargement du récapitulatif...</p>
      <template v-else>
        <ul class="flex flex-col gap-2 text-sm">
          <li v-for="line in lines" :key="line.productId">
            <template v-if="line.status === 'ok'">{{ line.quantity }} × {{ line.product.title }}</template>
            <span v-else class="text-destructive">{{ line.quantity }} × article indisponible</span>
          </li>
        </ul>
        <CartTotals :summary="summary" />
      </template>

      <Alert v-if="hasUnavailableLine" variant="destructive">
        <AlertDescription>
          <p>
            Un article n'a pas pu être chargé.
            <NuxtLink :to="{ query: { etape: 'panier' } }" class="underline">Vérifiez votre panier</NuxtLink>
            avant de commander.
          </p>
        </AlertDescription>
      </Alert>
      <Alert v-if="orderError" variant="destructive">
        <AlertDescription>{{ orderError }}</AlertDescription>
      </Alert>
    </section>

    <div class="flex justify-between gap-4 md:col-span-2">
      <Button type="button" variant="outline" @click="emit('back')">Retour</Button>
      <Button type="submit" :disabled="orderPending || !isCartLoaded || hasUnavailableLine">
        {{ orderPending ? 'Envoi...' : 'Confirmer la commande' }}
      </Button>
    </div>
  </form>
</template>
