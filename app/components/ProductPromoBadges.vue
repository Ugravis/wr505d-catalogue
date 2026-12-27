<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { DummyJsonProduct } from '#types/dummyjson'

const props = defineProps<{
  product: Pick<DummyJsonProduct, 'category'>
}>()

const isBeauty = computed(() => props.product.category === 'beauty')
</script>

<template>
  <div v-if="isBeauty" class="flex flex-wrap gap-1.5">
    <Badge class="light-surface border-border bg-white text-foreground">-10 % dès 3<span class="max-md:sr-only"> articles beauté</span></Badge>
  </div>
</template>
