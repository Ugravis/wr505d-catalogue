<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useRecentlyViewedProducts } from '@/composables/useRecentlyViewedProducts'
import { getCategoryToneClass } from '@/utils/categoryTone'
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
  <section v-if="products.length > 0" aria-labelledby="recently-viewed-title" class="flex flex-col gap-3 md:gap-4.5">
    <div class="flex items-center justify-between gap-4">
      <h2 id="recently-viewed-title" class="text-2xl md:text-[2rem]">Vus récemment</h2>
      <Button variant="ghost" size="sm" class="px-2 underline underline-offset-4" @click="history.clear()">Effacer l'historique</Button>
    </div>

    <!-- The negative margin lets the list scroll up to the edges of the screen. -->
    <ul class="-mx-4 flex gap-3 overflow-x-auto px-4 py-1.5 [scrollbar-width:thin] md:-mx-1.5 md:gap-5 md:px-1.5">
      <li v-for="product in products" :key="product.id" class="w-31 shrink-0 md:w-40">
        <NuxtLink :to="`/produits/${product.id}`" class="group flex flex-col gap-1.5 rounded-3xl">
          <div class="grid aspect-square place-items-center rounded-3xl p-4" :class="getCategoryToneClass(product.category)">
            <img
              :src="product.thumbnail"
              alt=""
              loading="lazy"
              width="128"
              height="128"
              class="size-full object-contain transition-transform group-hover:scale-105"
            >
          </div>
          <span class="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline md:text-base">{{ product.title }}</span>
          <span class="font-heading text-lg leading-tight font-extrabold tracking-[-0.03em]">{{ formatPrice(product.price) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
