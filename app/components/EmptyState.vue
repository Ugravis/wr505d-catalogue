<script setup lang="ts">
import type { Component } from 'vue'
import FlowerShape from '@/components/FlowerShape.vue'

defineProps<{
  title: string
  icon: Component
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-4 py-12 text-center">
    <div class="relative grid size-40 place-items-center">
      <FlowerShape class="absolute inset-0 size-full" petals="fill-petal" heart="fill-petal" />
      <span class="light-surface relative grid size-14 place-items-center rounded-full bg-sun">
        <component :is="icon" class="size-7" aria-hidden="true" />
      </span>
    </div>
    <p class="font-heading text-2xl font-extrabold tracking-tight">{{ title }}</p>
    <slot />
  </div>
</template>
