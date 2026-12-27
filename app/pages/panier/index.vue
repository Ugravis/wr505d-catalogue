<script setup lang="ts">
import CartContents from '@/components/CartContents.vue'
import { Button } from '@/components/ui/button'

useSeoMeta({
  title: 'Panier',
  description: 'Votre panier d\'achats.',
  robots: 'noindex'
})
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-2">
    <h1 class="mb-5 text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)] md:mb-8">Panier</h1>
    <CartContents layout="page">
      <template #action>
        <Button as-child size="lg" class="w-full">
          <NuxtLink to="/commande">Commander</NuxtLink>
        </Button>
      </template>
    </CartContents>
  </div>
</template>
