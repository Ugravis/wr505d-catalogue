<script setup lang="ts">
import CompareToggle from '@/components/CompareToggle.vue'
import FavoriteToggle from '@/components/FavoriteToggle.vue'
import ProductPromoBadges from '@/components/ProductPromoBadges.vue'
import ProductRating from '@/components/ProductRating.vue'
import ProductStock from '@/components/ProductStock.vue'
import { getCategoryToneClass } from '@/utils/categoryTone'
import { formatPrice } from '@/utils/formatPrice'
import { omitReviewParams } from '@/utils/reviews'
import { getStockStatus } from '#shared/stock'
import type { DummyJsonProduct } from '#types/dummyjson'

const props = defineProps<{
  product: DummyJsonProduct
}>()

const route = useRoute()
const stockStatus = computed(() => getStockStatus(props.product.stock))
</script>

<template>
  <article class="relative flex h-full flex-col gap-2 rounded-[1.625rem] has-[h2_a:focus-visible]:outline-2 has-[h2_a:focus-visible]:outline-offset-4 has-[h2_a:focus-visible]:outline-foreground md:gap-3.5 md:rounded-[2rem]">
    <div class="relative rounded-[1.625rem] px-4 pt-7 pb-3.5 md:rounded-[2rem] md:px-6.5 md:pt-8.5 md:pb-5" :class="getCategoryToneClass(product.category)">
      <img
        :src="product.thumbnail"
        :alt="product.title"
        loading="lazy"
        width="230"
        height="230"
        class="mx-auto aspect-square w-full max-w-58 object-contain"
        :class="{ 'opacity-45': stockStatus.kind === 'out' }"
      >
      <div class="absolute top-2 right-14 left-2 flex flex-wrap gap-1 md:top-3.5 md:right-16 md:left-3.5">
        <ProductStock v-if="stockStatus.kind !== 'in'" :stock="product.stock" />
        <ProductPromoBadges :product="product" />
      </div>
      <!-- Above the card-wide link overlay so the toggles stay clickable. -->
      <FavoriteToggle :product-id="product.id" :product-title="product.title" class="absolute top-1.5 right-1.5 z-10 md:top-3 md:right-3" />
      <CompareToggle :product-id="product.id" :product-title="product.title" icon-only class="absolute right-1.5 bottom-1.5 z-10 md:right-3 md:bottom-3" />
    </div>
    <div class="flex flex-1 flex-col gap-0.5 px-1 md:px-1.5">
      <div class="flex justify-between gap-3">
        <h2 class="line-clamp-2 font-sans text-[0.9375rem] leading-snug font-semibold tracking-normal md:text-[1.0625rem]">
          <NuxtLink :to="{ path: `/produits/${product.id}`, query: omitReviewParams(route.query) }" class="outline-none after:absolute after:inset-0">{{ product.title }}</NuxtLink>
        </h2>
        <ProductRating :rating="product.rating" class="max-md:hidden" />
      </div>
      <p class="mt-auto flex flex-wrap items-center justify-between gap-x-2">
        <span class="font-heading text-[1.1875rem] font-extrabold tracking-[-0.03em] md:text-2xl">{{ formatPrice(product.price) }}</span>
        <ProductRating :rating="product.rating" class="md:hidden" />
      </p>
    </div>
  </article>
</template>
