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
      <ul v-if="summary.messages.length > 0" class="flex flex-col gap-1 text-[0.9375rem] font-semibold text-destructive">
        <li v-for="message in summary.messages" :key="message">{{ message }}</li>
      </ul>
    </div>

    <dl class="flex flex-col gap-2.5">
      <div class="flex justify-between">
        <dt>Sous-total</dt>
        <dd>{{ formatPriceCents(summary.grossCents) }}</dd>
      </div>
      <div v-for="discount in summary.discounts" :key="discount.id" class="flex justify-between gap-4 font-semibold">
        <dt>{{ discount.label }}</dt>
        <dd>−{{ formatPriceCents(discount.amountCents) }}</dd>
      </div>
      <div class="flex flex-wrap justify-between gap-y-0.5">
        <dt>Livraison</dt>
        <dd>{{ summary.shippingCents === 0 ? 'Offerte' : formatPriceCents(summary.shippingCents) }}</dd>
        <dd class="basis-full text-sm text-muted-foreground">Livraison offerte dès {{ thresholdEuros }} € d'achat.</dd>
      </div>
      <div class="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 border-t-[1.5px] border-foreground pt-4 font-heading text-3xl font-extrabold tracking-[-0.03em]">
        <dt>Total</dt>
        <dd>{{ formatPriceCents(summary.totalCents) }}</dd>
      </div>
    </dl>
  </div>
</template>
