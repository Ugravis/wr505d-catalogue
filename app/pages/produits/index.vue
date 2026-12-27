<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import { RotateCw, SearchX } from '@lucide/vue'
import type { LocationQueryRaw } from 'vue-router'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import CatalogueHero from '@/components/catalogue/CatalogueHero.vue'
import CategoryChips from '@/components/catalogue/CategoryChips.vue'
import FiltersSheet from '@/components/catalogue/FiltersSheet.vue'
import PriceFilter from '@/components/catalogue/PriceFilter.vue'
import EmptyState from '@/components/EmptyState.vue'
import ProductCard from '@/components/ProductCard.vue'
import ProductCardSkeleton from '@/components/ProductCardSkeleton.vue'
import ProductGrid from '@/components/ProductGrid.vue'
import RecentlyViewed from '@/components/RecentlyViewed.vue'
import { useCategories } from '@/composables/useCategories'
import { PRODUCTS_PAGE_SIZE, useProducts, type ProductsFilters } from '@/composables/useProducts'
import { getCategoryLabel } from '@/utils/productLabels'
import { DEFAULT_SORT, SORT_OPTIONS, isSortOption } from '#shared/products'

const route = useRoute()
const router = useRouter()
const { categories } = useCategories()

function parsePage(value: unknown) {
  const raw = Number(value)
  return Number.isInteger(raw) && raw > 0 ? raw : 1
}

function parsePrice(value: unknown) {
  if (typeof value !== 'string' || value === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

const filters = computed<ProductsFilters>(() => ({
  page: parsePage(route.query.page),
  search: typeof route.query.q === 'string' ? route.query.q : '',
  category: typeof route.query.category === 'string' ? route.query.category : '',
  minPrice: parsePrice(route.query.minPrice),
  maxPrice: parsePrice(route.query.maxPrice),
  sort: isSortOption(route.query.sort) ? route.query.sort : DEFAULT_SORT
}))

const categoryLabel = computed(() => filters.value.category ? getCategoryLabel(filters.value.category) : '')
const pageTitle = computed(() => {
  const title = categoryLabel.value || 'Produits'
  return filters.value.page > 1 ? `${title} – Page ${filters.value.page}` : title
})
const pageDescription = computed(() => categoryLabel.value
  ? `Découvrez les produits de la catégorie ${categoryLabel.value} chez ChampaShop.`
  : 'Parcourez notre catalogue de produits : recherche, filtres, tri et pagination.')

// The sort, the price and the review parameters show the same products: they are left out.
useCanonical(() => {
  const query = new URLSearchParams()
  if (filters.value.category) query.set('category', filters.value.category)
  if (filters.value.page > 1) query.set('page', String(filters.value.page))
  return query.size > 0 ? `/produits?${query}` : '/produits'
})
useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: () => `${pageTitle.value} · ChampaShop`,
  ogDescription: pageDescription,
  // An endless number of result pages is of no use to search engines.
  robots: () => filters.value.search ? 'noindex, follow' : undefined
})

const { products, pending, error, pageCount, refresh } = useProducts(filters)

const searchInput = ref(filters.value.search)
const minPriceInput = ref(filters.value.minPrice?.toString() ?? '')
const maxPriceInput = ref(filters.value.maxPrice?.toString() ?? '')

function patchQuery(patch: LocationQueryRaw) {
  router.replace({
    query: {
      ...route.query,
      ...patch,
      page: undefined
    }
  })
}

const debouncedSearchUpdate = useDebounceFn((value: string) => patchQuery({ q: value.trim() || undefined }), 300)
const debouncedMinPriceUpdate = useDebounceFn((value: string) => patchQuery({ minPrice: value || undefined }), 300)
const debouncedMaxPriceUpdate = useDebounceFn((value: string) => patchQuery({ maxPrice: value || undefined }), 300)

watch(searchInput, debouncedSearchUpdate)
watch(minPriceInput, debouncedMinPriceUpdate)
watch(maxPriceInput, debouncedMaxPriceUpdate)

// Keep local inputs in sync with the URL (source of truth), e.g. on back/forward navigation.
watch(filters, (value) => {
  if (value.search !== searchInput.value) searchInput.value = value.search
  const minStr = value.minPrice?.toString() ?? ''
  if (minStr !== minPriceInput.value) minPriceInput.value = minStr
  const maxStr = value.maxPrice?.toString() ?? ''
  if (maxStr !== maxPriceInput.value) maxPriceInput.value = maxStr
})

function setSort(value: string) {
  patchQuery({ sort: value === DEFAULT_SORT ? undefined : value })
}

function goToPage(newPage: number) {
  router.push({
    query: {
      ...route.query,
      page: newPage > 1 ? newPage : undefined
    }
  })
}

/** Filters of the mobile panel: the search and the sort stay visible outside of it. */
const panelFiltersCount = computed(() =>
  [Boolean(filters.value.category), filters.value.minPrice !== undefined, filters.value.maxPrice !== undefined].filter(Boolean).length
)

const hasActiveFilters = computed(() =>
  Boolean(filters.value.search || filters.value.category || filters.value.minPrice !== undefined || filters.value.maxPrice !== undefined || filters.value.sort !== DEFAULT_SORT)
)

function resetFilters() {
  router.replace({ query: {} })
}
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-1">
    <CatalogueHero v-model:search="searchInput" :categories="categories" />

    <CategoryChips :categories="categories" :selected="filters.category" class="mt-7 max-md:hidden" />

    <div class="mt-3.5 mb-5 flex items-center gap-2 md:mt-5 md:mb-8 md:gap-6">
      <PriceFilter v-model:min="minPriceInput" v-model:max="maxPriceInput" class="max-md:hidden" />

      <FiltersSheet :active-count="panelFiltersCount" @reset="resetFilters">
        <div class="flex flex-col gap-2.5">
          <h3 class="text-xl">Catégorie</h3>
          <CategoryChips :categories="categories" :selected="filters.category" />
        </div>
        <div class="flex flex-col gap-2">
          <h3 class="text-xl">Prix</h3>
          <PriceFilter v-model:min="minPriceInput" v-model:max="maxPriceInput" />
        </div>
      </FiltersSheet>

      <Button v-if="hasActiveFilters" variant="ghost" class="underline underline-offset-4 max-md:hidden" @click="resetFilters">
        Réinitialiser les filtres
      </Button>

      <div class="flex min-w-0 items-center gap-2.5 max-md:flex-1 md:ml-auto">
        <label for="sort" class="shrink-0 text-[0.9375rem] font-semibold max-md:sr-only">Trier par</label>
        <Select :model-value="filters.sort" @update:model-value="(v) => setSort(String(v))">
          <SelectTrigger id="sort" class="w-full min-w-0 md:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="option in SORT_OPTIONS" :key="option.value" :value="option.value">
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <Alert v-if="error" variant="destructive" class="mb-8">
      <AlertTitle>Une erreur réseau est survenue</AlertTitle>
      <AlertDescription class="flex flex-wrap items-center justify-between gap-4">
        <span>Impossible de charger les produits pour le moment.</span>
        <Button size="sm" variant="outline" @click="refresh">
          <RotateCw class="size-4" />
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>

    <ProductGrid v-else-if="pending">
      <ProductCardSkeleton v-for="n in PRODUCTS_PAGE_SIZE" :key="n" />
    </ProductGrid>

    <EmptyState v-else-if="products.length === 0" title="Aucun résultat" :icon="SearchX">
      <p class="text-muted-foreground">Essayez d'élargir votre recherche ou vos filtres.</p>
      <Button v-if="hasActiveFilters" variant="outline" @click="resetFilters">Réinitialiser les filtres</Button>
    </EmptyState>

    <template v-else>
      <ProductGrid>
        <ProductCard v-for="product in products" :key="product.id" :product="product" />
      </ProductGrid>

      <Pagination
        v-if="pageCount > 1"
        :page="filters.page"
        :items-per-page="PRODUCTS_PAGE_SIZE"
        :total="pageCount * PRODUCTS_PAGE_SIZE"
        :sibling-count="1"
        show-edges
        class="mt-8 md:mt-12"
        @update:page="goToPage"
      >
        <PaginationContent v-slot="{ items }">
          <PaginationPrevious />
          <template v-for="(item, index) in items">
            <PaginationItem
              v-if="item.type === 'page'"
              :key="index"
              :value="item.value"
              :is-active="item.value === filters.page"
            >
              {{ item.value }}
            </PaginationItem>
            <PaginationEllipsis v-else :key="`ellipsis-${index}`" :index="index" />
          </template>
          <PaginationNext />
        </PaginationContent>
      </Pagination>
    </template>

    <RecentlyViewed class="mt-12 md:mt-18" />
  </div>
</template>
