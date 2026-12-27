<script setup lang="ts">
import { Star } from '@lucide/vue'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import CompareToggle from '@/components/CompareToggle.vue'
import ProductPromoBadges from '@/components/ProductPromoBadges.vue'
import { formatPrice } from '@/utils/formatPrice'
import type { DummyJsonProduct } from '#types/dummyjson'

defineProps<{
  product: DummyJsonProduct
}>()

const route = useRoute()
</script>

<template>
  <Card class="relative flex h-full flex-col overflow-hidden py-0 has-[[data-slot=card-title]_a:focus-visible]:outline-2 has-[[data-slot=card-title]_a:focus-visible]:outline-offset-2 has-[[data-slot=card-title]_a:focus-visible]:outline-foreground">
    <div class="aspect-square w-full overflow-hidden bg-muted">
      <img
        :src="product.thumbnail"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover"
      >
    </div>
    <CardHeader class="pt-4">
      <CardTitle as="h2" class="line-clamp-2 text-base">
        <NuxtLink :to="{ path: `/produits/${product.id}`, query: route.query }" class="after:absolute after:inset-0">{{ product.title }}</NuxtLink>
      </CardTitle>
    </CardHeader>
    <CardContent class="flex flex-1 flex-col gap-2">
      <ProductPromoBadges :product="product" />
      <div class="flex items-center gap-1 text-sm text-muted-foreground">
        <Star class="size-4 fill-yellow-400 text-yellow-400" />
        <span>{{ product.rating.toFixed(1) }}</span>
      </div>
    </CardContent>
    <CardFooter class="flex items-center justify-between gap-2 pb-4">
      <span class="text-lg font-semibold">{{ formatPrice(product.price) }}</span>
      <!-- Above the card-wide link overlay so the toggle stays clickable. -->
      <CompareToggle :product-id="product.id" :product-title="product.title" class="relative z-10" />
    </CardFooter>
  </Card>
</template>
