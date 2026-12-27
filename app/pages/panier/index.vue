<script setup lang="ts">
import CartContents from '@/components/CartContents.vue'
import { Button } from '@/components/ui/button'

const cart = useCartStore()

useSeoMeta({
  title: 'Panier',
  description: 'Votre panier d\'achats.'
})
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-8">
    <h1 class="mb-6 text-2xl font-bold">Panier</h1>
    <CartContents layout="page" />
    <div v-if="cart.itemCount > 0" class="mt-6 flex justify-end">
      <Button as-child size="lg">
        <NuxtLink to="/commande">Commander</NuxtLink>
      </Button>
    </div>
  </div>
</template>
