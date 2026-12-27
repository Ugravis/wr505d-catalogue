<script setup lang="ts">
import { Heart } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const props = defineProps<{
  productId: number
  productTitle: string
}>()

const favorites = useFavoritesStore()
const isFavorite = computed(() => favorites.has(props.productId))
/** Nothing moves when the page loads. */
const hasChanged = ref(false)

function toggle() {
  hasChanged.value = true
  favorites.toggle(props.productId)
}
</script>

<template>
  <Button
    type="button"
    variant="ghost"
    size="icon"
    class="bg-background"
    :aria-pressed="isFavorite"
    :aria-label="`Ajouter ${productTitle} aux favoris`"
    @click="toggle"
  >
    <Heart class="size-5" :class="{ 'fill-current': isFavorite, 'animate-pop': isFavorite && hasChanged }" aria-hidden="true" />
  </Button>
</template>
