<script setup lang="ts">
import { Input } from '@/components/ui/input'

const min = defineModel<string>('min', { required: true })
const max = defineModel<string>('max', { required: true })

// Displayed both in the page and in the mobile panel.
const id = useId()
</script>

<template>
  <div class="grid grid-cols-2 gap-2.5 md:flex md:gap-4 lg:gap-6">
    <div class="flex flex-col gap-1 md:flex-row md:items-center md:gap-2.5">
      <label :for="`${id}-min`" class="text-[0.9375rem] font-semibold whitespace-nowrap">Prix min</label>
      <Input :id="`${id}-min`" v-model="min" type="number" min="0" placeholder="0" class="md:w-24 lg:w-28" />
    </div>
    <div class="flex flex-col gap-1 md:flex-row md:items-center md:gap-2.5">
      <label :for="`${id}-max`" class="text-[0.9375rem] font-semibold whitespace-nowrap">Prix max</label>
      <Input :id="`${id}-max`" v-model="max" type="number" min="0" placeholder="999" class="md:w-24 lg:w-28" />
    </div>
  </div>
</template>
