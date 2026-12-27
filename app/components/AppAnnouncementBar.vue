<script setup lang="ts">
import { X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { focusMainContent } from '@/utils/focus'
import { FREE_SHIPPING_THRESHOLD_CENTS } from '@/utils/promotions'

const dismissed = useCookie<boolean>('shipping-banner-dismissed', {
  default: () => false,
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
  path: '/'
})

const thresholdEuros = FREE_SHIPPING_THRESHOLD_CENTS / 100

function close() {
  dismissed.value = true
  focusMainContent({ preventScroll: true })
}
</script>

<template>
  <section v-if="!dismissed" aria-label="Annonce" class="relative bg-[#35113b] [--focus-ring:#fff] px-12 py-2 text-center text-[0.9375rem] font-semibold text-white">
    <p>Livraison offerte dès {{ thresholdEuros }} € d'achat</p>

    <Button
      variant="ghost"
      size="icon"
      class="absolute right-2 top-1/2 size-8 -translate-y-1/2 text-white hover:bg-white/15 hover:text-white"
      aria-label="Fermer le bandeau"
      @click="close"
    >
      <X class="size-4" />
    </Button>
  </section>
</template>
