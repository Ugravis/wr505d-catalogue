<script setup lang="ts">
import { Search } from '@lucide/vue'
import FlowerShape from '@/components/FlowerShape.vue'
import { Input } from '@/components/ui/input'

const HERO_IMAGE = 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women\'s-leather-bag/2.webp'

const search = defineModel<string>('search', { required: true })
</script>

<template>
  <section class="light-surface relative flex items-center overflow-hidden rounded-[1.875rem] bg-petal px-4.5 py-5.5 md:min-h-[21.5rem] md:rounded-[2.75rem] md:p-12">
    <FlowerShape
      petals="fill-white"
      class="absolute -right-18 -top-22 animate-spin-slow size-58 md:-right-18 md:-top-35 md:size-155"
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

    <div class="relative grid w-full gap-3.5 md:max-w-1/2 md:gap-6.5">
      <h1 class="text-[2.375rem] leading-[0.95] max-md:max-w-58 md:text-[clamp(3rem,6.4vw,5.5rem)]">Plus de 200 références</h1>
      <div class="relative max-w-md">
        <Search class="pointer-events-none absolute left-4.5 top-1/2 size-5 -translate-y-1/2" aria-hidden="true" />
        <Input
          v-model="search"
          type="search"
          placeholder="Rechercher un produit..."
          class="border-foreground pl-12 md:h-14"
          aria-label="Rechercher un produit"
        />
      </div>
    </div>
  </section>
</template>
