<script setup lang="ts">
import { formatPriceCents } from '@/utils/formatPrice'
import { FREE_SHIPPING_THRESHOLD_CENTS, type CartSummary } from '@/utils/promotions'

defineProps<{ summary: CartSummary }>()

const thresholdEuros = FREE_SHIPPING_THRESHOLD_CENTS / 100
</script>

<template>
  <div class="flex flex-col gap-4">
    <ul v-if="summary.messages.length > 0" class="flex flex-col gap-1 text-sm text-destructive">
      <li v-for="message in summary.messages" :key="message">{{ message }}</li>
    </ul>

    <dl class="flex flex-col gap-2 text-sm">
      <div class="flex justify-between">
        <dt>Sous-total</dt>
        <dd>{{ formatPriceCents(summary.grossCents) }}</dd>
      </div>
      <div v-for="discount in summary.discounts" :key="discount.id" class="flex justify-between text-green-600">
        <dt>{{ discount.label }}</dt>
        <dd>−{{ formatPriceCents(discount.amountCents) }}</dd>
      </div>
      <div class="flex flex-col gap-0.5">
        <div class="flex justify-between">
          <dt>Livraison</dt>
          <dd>{{ summary.shippingCents === 0 ? 'Offerte' : formatPriceCents(summary.shippingCents) }}</dd>
        </div>
        <p class="text-xs text-muted-foreground">Livraison offerte dès {{ thresholdEuros }} € d'achat.</p>
      </div>
      <div class="flex justify-between border-t pt-2 text-xl font-semibold">
        <dt>Total</dt>
        <dd>{{ formatPriceCents(summary.totalCents) }}</dd>
      </div>
    </dl>
  </div>
</template>
