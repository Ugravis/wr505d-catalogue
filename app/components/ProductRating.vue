<script setup lang="ts">
import { Star } from '@lucide/vue'

const props = defineProps<{ rating: number }>()

const label = computed(() => props.rating.toFixed(1))
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-1 text-[0.9375rem] font-semibold">
    <Star class="size-3.5 fill-current" aria-hidden="true" />
    <span class="sr-only">Note :</span>
    {{ label }}
    <slot />
  </span>
</template>
