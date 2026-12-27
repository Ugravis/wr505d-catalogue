<script setup lang="ts">
import { CircleCheck } from '@lucide/vue'
import { PAYMENT_METHODS, type PlacedOrder } from '#shared/checkout'
import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/utils/formatPrice'

const props = defineProps<{ order: PlacedOrder }>()

const paymentLabel = computed(() => PAYMENT_METHODS.find(method => method.value === props.order.paymentMethod)?.label)
</script>

<template>
  <div class="flex flex-col items-center gap-4 py-8 text-center">
    <CircleCheck class="size-12 text-green-600" aria-hidden="true" />
    <p class="text-lg font-medium">Merci, votre commande n° {{ order.orderId }} est enregistrée.</p>
    <p class="text-sm text-muted-foreground">
      Total : {{ formatPriceCents(order.totalCents) }} · Paiement fictif : {{ paymentLabel }}
    </p>
    <Button as-child>
      <NuxtLink to="/produits">Continuer mes achats</NuxtLink>
    </Button>
  </div>
</template>
