<script setup lang="ts">
import { Maximize2, ShoppingCart } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { getCartLabel } from '@/utils/cartLines'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import CartContents from '@/components/CartContents.vue'
import CountBadge from '@/components/CountBadge.vue'

const cart = useCartStore()
const open = ref(false)
const cartLabel = computed(() => getCartLabel(cart.itemCount))
</script>

<template>
  <Sheet v-model:open="open">
    <SheetTrigger as-child>
      <Button type="button" class="pr-2 has-[>svg]:pr-2 max-md:hidden" :aria-label="cartLabel">
        <ShoppingCart class="size-5" aria-hidden="true" />
        Panier
        <CountBadge :count="cart.itemCount" class="h-8 min-w-8 px-1.5" />
      </Button>
    </SheetTrigger>

    <SheetContent class="w-full gap-0 overflow-y-auto border-l-0 sm:max-w-md md:rounded-l-[2.5rem]">
      <SheetHeader class="p-6">
        <SheetTitle>Panier</SheetTitle>
        <SheetDescription class="sr-only">Contenu de votre panier et récapitulatif de la commande.</SheetDescription>
      </SheetHeader>

      <div class="flex-1 px-6">
        <CartContents layout="panel" />
      </div>

      <div class="mt-auto flex flex-col gap-2 p-6">
        <Button v-if="cart.itemCount > 0" as-child @click="open = false">
          <NuxtLink to="/commande">Commander</NuxtLink>
        </Button>
        <Button as-child variant="outline" @click="open = false">
          <NuxtLink to="/panier">
            <Maximize2 class="size-4" />
            Voir en pleine page
          </NuxtLink>
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
