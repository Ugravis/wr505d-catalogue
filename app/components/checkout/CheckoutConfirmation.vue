<script setup lang="ts">
import { Check } from '@lucide/vue'
import { PAYMENT_METHODS, type PlacedOrder } from '#shared/checkout'
import FlowerShape from '@/components/FlowerShape.vue'
import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/utils/formatPrice'

const props = defineProps<{ order: PlacedOrder }>()

const paymentLabel = computed(() => PAYMENT_METHODS.find(method => method.value === props.order.paymentMethod)?.label)
</script>

<template>
  <div class="light-surface flex flex-col items-center gap-4 rounded-[1.875rem] bg-petal px-5 py-10 text-center md:rounded-[2.75rem] md:py-16">
    <div class="relative grid size-32 place-items-center md:size-40">
      <FlowerShape class="absolute inset-0 size-full" petals="fill-white" heart="fill-white" is-blooming />
      <span class="relative grid size-14 animate-pop place-items-center rounded-full bg-sun">
        <Check class="size-7" aria-hidden="true" />
      </span>
    </div>
    <p class="max-w-xl font-heading text-2xl leading-tight font-extrabold tracking-[-0.03em] md:text-4xl">Merci, votre commande n° {{ order.orderId }} est enregistrée.</p>
    <p>Total : {{ formatPriceCents(order.totalCents) }} · Paiement fictif : {{ paymentLabel }}</p>
    <Button as-child size="lg">
      <NuxtLink to="/produits">Continuer mes achats</NuxtLink>
    </Button>
  </div>
</template>
