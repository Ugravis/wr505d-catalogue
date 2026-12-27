<script setup lang="ts">
import FlowerShape from '@/components/FlowerShape.vue'

defineProps<{ petals?: string }>()
</script>

<template>
  <NuxtLink to="/produits" class="flex items-center gap-2 rounded-full font-heading text-[1.375rem] font-extrabold tracking-[-0.03em] md:gap-2.5 md:text-[1.75rem]">
    <FlowerShape class="size-9 md:size-10.5" :petals="petals" />
    ChampaShop
  </NuxtLink>
</template>
