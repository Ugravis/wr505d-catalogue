<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import { Search } from '@lucide/vue'
import { Input } from '@/components/ui/input'
import { getCategoryToneClass } from '@/utils/categoryTone'
import { formatPrice } from '@/utils/formatPrice'
import { findCategories } from '@/utils/searchSuggestions'
import type { ProductsApiResponse } from '#shared/products'
import type { DummyJsonCategory, DummyJsonProduct } from '#types/dummyjson'

const MIN_LENGTH = 2
const MAX_PRODUCTS = 5
const MAX_CATEGORIES = 2

const props = defineProps<{ categories: DummyJsonCategory[] }>()
const search = defineModel<string>({ required: true })

interface Suggestion {
  id: string
  title: string
  to: { path: string, query?: Record<string, string> }
  product?: DummyJsonProduct
}

const listId = useId()
const products = ref<DummyJsonProduct[]>([])
const isOpen = ref(false)
const activeIndex = ref(-1)

const suggestions = computed<Suggestion[]>(() => [
  ...findCategories(props.categories, search.value, MAX_CATEGORIES).map(category => ({
    id: `${listId}-${category.slug}`,
    title: category.name,
    to: { path: '/produits', query: { category: category.slug } }
  })),
  ...products.value.map(product => ({
    id: `${listId}-${product.id}`,
    title: product.title,
    to: { path: `/produits/${product.id}` },
    product
  }))
])
const isExpanded = computed(() => isOpen.value && suggestions.value.length > 0)
const activeSuggestion = computed(() => isExpanded.value ? suggestions.value[activeIndex.value] : undefined)

const loadProducts = useDebounceFn(async (query: string) => {
  try {
    const response = await $fetch<ProductsApiResponse>('/api/products', { query: { q: query } })
    // Ignores a response that arrives after the text changed again.
    if (query === search.value.trim()) products.value = response.products.slice(0, MAX_PRODUCTS)
  } catch {
    // The suggestions are a shortcut: the results of the page show the error.
    products.value = []
  }
}, 250)

/** Only what the visitor types opens the list, not a value coming from the URL. */
function onInput() {
  const query = search.value.trim()
  activeIndex.value = -1
  isOpen.value = query.length >= MIN_LENGTH
  if (isOpen.value) loadProducts(query)
  else products.value = []
}

function move(step: 1 | -1) {
  const { length } = suggestions.value
  if (!isExpanded.value) {
    isOpen.value = search.value.trim().length >= MIN_LENGTH
    return
  }
  activeIndex.value = activeIndex.value < 0 && step < 0 ? length - 1 : (activeIndex.value + step + length) % length
}

async function choose(suggestion: Suggestion) {
  isOpen.value = false
  await navigateTo(suggestion.to)
}

function onEnter() {
  if (activeSuggestion.value) choose(activeSuggestion.value)
  else isOpen.value = false
}

/** Closes the list first; the browser clears the field at the second press. */
function onEscape(event: KeyboardEvent) {
  if (!isExpanded.value) return
  event.preventDefault()
  isOpen.value = false
}
</script>

<template>
  <div class="relative max-w-md">
    <Search class="pointer-events-none absolute top-1/2 left-4.5 size-5 -translate-y-1/2" aria-hidden="true" />
    <Input
      v-model="search"
      type="search"
      role="combobox"
      placeholder="Rechercher un produit..."
      class="border-foreground pl-12 md:h-14"
      autocomplete="off"
      aria-label="Rechercher un produit"
      aria-autocomplete="list"
      :aria-expanded="isExpanded"
      :aria-controls="listId"
      :aria-activedescendant="activeSuggestion?.id"
      @input="onInput"
      @blur="isOpen = false"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter="onEnter"
      @keydown.esc="onEscape"
    />
    <p role="status" class="sr-only">
      <template v-if="isExpanded">{{ suggestions.length }} suggestion{{ suggestions.length > 1 ? 's' : '' }}, flèches pour parcourir.</template>
    </p>

    <ul
      v-show="isExpanded"
      :id="listId"
      role="listbox"
      aria-label="Suggestions"
      class="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-3xl border-[1.5px] bg-popover p-2 text-popover-foreground"
    >
      <!-- mousedown.prevent keeps the focus in the field, otherwise the list closes before the click. -->
      <li
        v-for="(suggestion, index) in suggestions"
        :id="suggestion.id"
        :key="suggestion.id"
        role="option"
        :aria-selected="index === activeIndex"
        class="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl p-1.5 hover:bg-muted aria-selected:bg-muted aria-selected:outline-2 aria-selected:outline-foreground"
        @mousedown.prevent
        @click="choose(suggestion)"
      >
        <template v-if="suggestion.product">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl p-1" :class="getCategoryToneClass(suggestion.product.category)">
            <img :src="suggestion.product.thumbnail" alt="" width="36" height="36" class="size-full object-contain">
          </span>
          <span lang="en" class="min-w-0 flex-1 truncate font-semibold">{{ suggestion.title }}</span>
          <span class="shrink-0 pr-2 font-bold">{{ formatPrice(suggestion.product.price) }}</span>
        </template>
        <template v-else>
          <Search class="mx-3 size-5 shrink-0" aria-hidden="true" />
          <span class="font-semibold">{{ suggestion.title }}</span>
          <span class="text-muted-foreground">Catégorie</span>
        </template>
      </li>
    </ul>
  </div>
</template>
