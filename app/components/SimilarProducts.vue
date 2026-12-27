<script setup lang="ts">
import ProductCard from '@/components/ProductCard.vue'
import ProductGrid from '@/components/ProductGrid.vue'
import { getCategoryLabel } from '@/utils/productLabels'
import type { ProductsApiResponse } from '#shared/products'

const MAX_PRODUCTS = 4

const props = defineProps<{
  /** Product currently displayed, left out of the list. */
  productId: number
  category: string
}>()

const { data } = await useAsyncData(
  () => `similar-${props.category}`,
  () => $fetch<ProductsApiResponse>('/api/products', { query: { category: props.category, sort: 'rating-desc' } })
)

const products = computed(() => (data.value?.products ?? [])
  .filter(product => product.id !== props.productId && product.stock > 0)
  .slice(0, MAX_PRODUCTS))
</script>

<template>
  <section v-if="products.length > 0" aria-labelledby="similar-title" class="flex flex-col gap-4 md:gap-5">
    <div class="flex flex-wrap items-center justify-between gap-x-4">
      <h2 id="similar-title" class="text-2xl md:text-[2rem]">Dans la même catégorie</h2>
      <NuxtLink :to="{ path: '/produits', query: { category } }" class="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        Tout voir : {{ getCategoryLabel(category) }}
      </NuxtLink>
    </div>
    <ProductGrid>
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </ProductGrid>
  </section>
</template>
