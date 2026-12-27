<script setup lang="ts">
import ProductSearch from '@/components/catalogue/ProductSearch.vue'
import FlowerShape from '@/components/FlowerShape.vue'
import type { DummyJsonCategory } from '#types/dummyjson'

const HERO_IMAGE = 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women\'s-leather-bag/2.webp'

defineProps<{ categories: DummyJsonCategory[] }>()
const search = defineModel<string>('search', { required: true })
</script>

<template>
  <!-- The stacking order lets the suggestions cover the filters below. -->
  <section class="light-surface relative z-20 flex items-center rounded-[1.875rem] bg-petal px-4.5 py-5.5 md:min-h-[21.5rem] md:rounded-[2.75rem] md:p-12">
    <!-- Clipped apart from the search, whose suggestions overflow the banner. -->
    <div class="absolute inset-0 overflow-hidden rounded-[inherit]">
      <FlowerShape
        petals="fill-white"
        class="absolute -right-18 -top-22 size-58 animate-spin-slow md:-right-18 md:-top-35 md:size-155"
      />
      <!-- Lazy, so that phones never download the hidden picture. -->
      <img
        :src="HERO_IMAGE"
        alt=""
        width="360"
        height="360"
        loading="lazy"
        class="absolute -bottom-3.5 right-15 w-90 max-w-[42%] max-md:hidden"
      >
    </div>

    <div class="relative grid w-full gap-3.5 md:max-w-1/2 md:gap-6.5">
      <h1 class="text-[2.375rem] leading-[0.95] max-md:max-w-58 md:text-[clamp(3rem,6.4vw,5.5rem)]">Près de 200 références</h1>
      <ProductSearch v-model="search" :categories="categories" />
    </div>
  </section>
</template>
