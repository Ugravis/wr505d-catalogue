<script setup lang="ts">
import { Check, GitCompareArrows } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const props = defineProps<{
  productId: number
  productTitle: string
}>()

const compare = useCompareStore()
const isSelected = computed(() => compare.has(props.productId))
</script>

<template>
  <Button
    type="button"
    variant="outline"
    size="sm"
    :aria-pressed="isSelected"
    :aria-label="`Comparer ${productTitle}`"
    @click="compare.toggle(productId)"
  >
    <Check v-if="isSelected" class="size-4" aria-hidden="true" />
    <GitCompareArrows v-else class="size-4" aria-hidden="true" />
    Comparer
  </Button>
</template>
