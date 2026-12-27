<script setup lang="ts">
import { Check, GitCompareArrows } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const props = defineProps<{
  productId: number
  productTitle: string
  iconOnly?: boolean
}>()

const compare = useCompareStore()
const isSelected = computed(() => compare.has(props.productId))
</script>

<template>
  <Button
    type="button"
    :variant="isSelected ? 'default' : iconOnly ? 'ghost' : 'secondary'"
    :size="iconOnly ? 'icon' : 'lg'"
    :class="{ 'bg-background': iconOnly && !isSelected }"
    :aria-pressed="isSelected"
    :aria-label="`Comparer ${productTitle}`"
    @click="compare.toggle(productId)"
  >
    <Check v-if="isSelected" class="size-5" aria-hidden="true" />
    <GitCompareArrows v-else class="size-5" aria-hidden="true" />
    <template v-if="!iconOnly">Comparer</template>
  </Button>
</template>
