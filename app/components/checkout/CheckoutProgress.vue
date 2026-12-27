<script setup lang="ts">
import { CHECKOUT_STEPS, type CheckoutStep } from '#shared/checkout'

const props = defineProps<{ current: CheckoutStep }>()

const currentIndex = computed(() => CHECKOUT_STEPS.findIndex(step => step.id === props.current))
</script>

<template>
  <nav aria-label="Étapes de la commande">
    <ol class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      <li
        v-for="(step, index) in CHECKOUT_STEPS"
        :key="step.id"
        class="flex items-center gap-2"
        :class="index === currentIndex ? 'font-semibold' : 'text-muted-foreground'"
        :aria-current="index === currentIndex ? 'step' : undefined"
      >
        <span
          class="flex size-6 items-center justify-center rounded-full border text-xs"
          :class="index <= currentIndex ? 'border-primary bg-primary text-primary-foreground' : ''"
        >
          {{ index + 1 }}
        </span>
        {{ step.label }}
        <span v-if="index < currentIndex" class="sr-only">(terminée)</span>
      </li>
    </ol>
  </nav>
</template>
