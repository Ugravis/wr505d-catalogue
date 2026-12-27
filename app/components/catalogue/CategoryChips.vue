<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { getCategoryToneClass } from '@/utils/categoryTone'
import type { DummyJsonCategory } from '#types/dummyjson'

const COLLAPSED_COUNT = 6

const props = defineProps<{
  categories: DummyJsonCategory[]
  /** Slug of the active category, empty for all of them. */
  selected: string
}>()

const route = useRoute()
const isExpanded = ref(false)
const listId = useId()

/** The active category always stays visible, even when the list is collapsed. */
const visibleCategories = computed(() => isExpanded.value
  ? props.categories
  : props.categories.filter((category, index) => index < COLLAPSED_COUNT || category.slug === props.selected))

function linkTo(slug?: string) {
  return { path: '/produits', query: { ...route.query, category: slug, page: undefined } }
}

const CHIP = 'inline-flex min-h-11 items-center rounded-full px-4.5 font-semibold hover:underline aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground'
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <ul :id="listId" class="contents" aria-label="Catégories">
      <li>
        <NuxtLink :to="linkTo()" replace :class="[CHIP, 'bg-muted']" :aria-current="selected === '' ? 'true' : undefined">
          Toutes les catégories
        </NuxtLink>
      </li>
      <li v-for="category in visibleCategories" :key="category.slug">
        <NuxtLink
          :to="linkTo(category.slug)"
          replace
          :class="[CHIP, category.slug === selected ? '' : getCategoryToneClass(category.slug)]"
          :aria-current="category.slug === selected ? 'true' : undefined"
        >
          {{ category.name }}
        </NuxtLink>
      </li>
    </ul>
    <Button
      v-if="categories.length > COLLAPSED_COUNT"
      type="button"
      variant="outline"
      class="h-11 font-semibold"
      :aria-expanded="isExpanded"
      :aria-controls="listId"
      @click="isExpanded = !isExpanded"
    >
      {{ isExpanded ? 'Moins de catégories' : 'Plus de catégories' }}
      <ChevronDown class="size-4.5 transition-transform" :class="{ 'rotate-180': isExpanded }" aria-hidden="true" />
    </Button>
  </div>
</template>
