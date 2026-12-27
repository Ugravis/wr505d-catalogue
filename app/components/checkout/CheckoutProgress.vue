<script setup lang="ts">
import { Check } from '@lucide/vue'
import { CHECKOUT_STEPS, type CheckoutStep } from '#shared/checkout'
import FlowerShape from '@/components/FlowerShape.vue'

const props = defineProps<{ current: CheckoutStep }>()

const currentIndex = computed(() => CHECKOUT_STEPS.findIndex(step => step.id === props.current))

function petals(index: number): string {
  if (index === currentIndex.value) return 'fill-sun'
  return index < currentIndex.value ? 'fill-petal' : 'fill-muted'
}
</script>

<template>
  <nav aria-label="Étapes de la commande" class="flex items-center justify-between gap-3">
    <ol class="flex gap-1.5 md:flex-wrap md:gap-x-7 md:gap-y-2">
      <li
        v-for="(step, index) in CHECKOUT_STEPS"
        :key="step.id"
        class="flex items-center gap-2"
        :class="index === currentIndex ? 'font-bold' : 'text-muted-foreground'"
        :aria-current="index === currentIndex ? 'step' : undefined"
      >
        <span class="light-surface relative grid size-10 shrink-0 place-items-center md:size-12">
          <FlowerShape class="absolute inset-0 size-full" :petals="petals(index)" :heart="petals(index)" />
          <Check v-if="index < currentIndex" class="relative size-4.5" aria-hidden="true" />
          <span v-else class="relative text-[0.9375rem] font-extrabold">{{ index + 1 }}</span>
        </span>
        <span class="max-md:sr-only">{{ step.label }}</span>
        <span v-if="index < currentIndex" class="sr-only">(terminée)</span>
      </li>
    </ol>
    <p class="shrink-0 text-[0.9375rem] font-semibold md:hidden" aria-hidden="true">Étape {{ currentIndex + 1 }} sur {{ CHECKOUT_STEPS.length }}</p>
  </nav>
</template>
