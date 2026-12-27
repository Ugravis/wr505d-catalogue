<script setup lang="ts">
import { formatPriceCents } from '@/utils/formatPrice'
import { FREE_SHIPPING_THRESHOLD_CENTS, type CartSummary } from '@/utils/promotions'

defineProps<{ summary: CartSummary }>()

const thresholdEuros = FREE_SHIPPING_THRESHOLD_CENTS / 100
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Always rendered: a live region must exist before its content changes to be announced. -->
    <div role="status">
      <ul v-if="summary.messages.length > 0" class="flex flex-col gap-1 text-sm text-destructive">
        <li v-for="message in summary.messages" :key="message">{{ message }}</li>
      </ul>
    </div>

    <dl class="flex flex-col gap-2 text-sm">
      <div class="flex justify-between">
        <dt>Sous-total</dt>
        <dd>{{ formatPriceCents(summary.grossCents) }}</dd>
      </div>
      <div v-for="discount in summary.discounts" :key="discount.id" class="flex justify-between text-green-700 dark:text-green-400">
        <dt>{{ discount.label }}</dt>
        <dd>−{{ formatPriceCents(discount.amountCents) }}</dd>
      </div>
      <div class="flex flex-wrap justify-between gap-y-0.5">
        <dt>Livraison</dt>
        <dd>{{ summary.shippingCents === 0 ? 'Offerte' : formatPriceCents(summary.shippingCents) }}</dd>
        <dd class="basis-full text-xs text-muted-foreground">Livraison offerte dès {{ thresholdEuros }} € d'achat.</dd>
      </div>
      <div class="flex justify-between border-t pt-2 text-xl font-semibold">
        <dt>Total</dt>
        <dd>{{ formatPriceCents(summary.totalCents) }}</dd>
      </div>
    </dl>
  </div>
</template>
