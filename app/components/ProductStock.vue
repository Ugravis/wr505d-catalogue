<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { getStockLabel, getStockStatus } from '#shared/stock'

const props = defineProps<{
  stock: number
}>()

const status = computed(() => getStockStatus(props.stock))
const label = computed(() => getStockLabel(status.value))
const TONES = {
  out: 'bg-white',
  low: 'bg-sun',
  in: 'bg-mint'
} as const
</script>

<template>
  <Badge class="light-surface border-transparent text-foreground" :class="TONES[status.kind]">
    {{ label }}
  </Badge>
</template>
