<script setup lang="ts">
import { SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

defineProps<{ activeCount: number }>()
const emit = defineEmits<{ reset: [] }>()
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button type="button" class="md:hidden">
        <SlidersHorizontal class="size-5" aria-hidden="true" />
        Filtres<template v-if="activeCount > 0"> ({{ activeCount }})</template>
      </Button>
    </SheetTrigger>

    <SheetContent side="bottom" class="gap-0 border-t-0 md:hidden">
      <SheetHeader class="px-4 pt-5">
        <SheetTitle>Filtres</SheetTitle>
        <SheetDescription class="sr-only">Les produits sont filtrés à chaque modification.</SheetDescription>
      </SheetHeader>

      <div class="flex flex-col gap-5 overflow-y-auto px-4 pb-4 pt-1">
        <slot />
      </div>

      <div class="flex gap-2.5 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <Button type="button" variant="outline" @click="emit('reset')">Réinitialiser</Button>
        <SheetClose as-child>
          <Button type="button" class="flex-1">Voir les produits</Button>
        </SheetClose>
      </div>
    </SheetContent>
  </Sheet>
</template>
