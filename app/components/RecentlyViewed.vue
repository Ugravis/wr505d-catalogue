<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useRecentlyViewedProducts } from '@/composables/useRecentlyViewedProducts'
import { formatPrice } from '@/utils/formatPrice'

const props = defineProps<{
  /** Product currently displayed, left out of the list. */
  excludeId?: number
}>()

const history = useRecentlyViewedStore()

const ids = computed(() => history.ids.filter(id => id !== props.excludeId))
const { products, ready } = useRecentlyViewedProducts(ids)
await ready
</script>

<template>
  <section v-if="products.length > 0" aria-labelledby="recently-viewed-title" class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-4">
      <h2 id="recently-viewed-title" class="text-xl font-semibold">Vus récemment</h2>
      <Button variant="ghost" size="sm" @click="history.clear()">Effacer l'historique</Button>
    </div>

    <ul class="flex gap-4 overflow-x-auto p-1 pb-2">
      <li v-for="product in products" :key="product.id" class="w-36 shrink-0">
        <NuxtLink :to="`/produits/${product.id}`" class="group flex flex-col gap-2">
          <div class="aspect-square overflow-hidden rounded-md border bg-muted">
            <img
              :src="product.thumbnail"
              alt=""
              loading="lazy"
              width="144"
              height="144"
              class="h-full w-full object-cover transition-transform group-hover:scale-105"
            >
          </div>
          <span class="line-clamp-2 text-sm group-hover:underline">{{ product.title }}</span>
          <span class="text-sm font-semibold">{{ formatPrice(product.price) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
