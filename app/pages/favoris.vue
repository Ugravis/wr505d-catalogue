<script setup lang="ts">
import { Heart, RotateCw } from '@lucide/vue'
import EmptyState from '@/components/EmptyState.vue'
import ProductCard from '@/components/ProductCard.vue'
import ProductGrid from '@/components/ProductGrid.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { DummyJsonProduct } from '#types/dummyjson'

useSeoMeta({
  title: 'Favoris',
  description: 'Vos produits favoris.',
  robots: 'noindex'
})

const favorites = useFavoritesStore()
const { data, error, refresh } = await useAsyncData<DummyJsonProduct[]>(
  'favorites',
  () => $fetch<DummyJsonProduct[]>('/api/products/batch', { query: { ids: favorites.ids.join(',') } }),
  { default: () => [] }
)

/** A removed product leaves the page at once, without another request. */
const products = computed(() => data.value.filter(product => favorites.has(product.id)))

const heading = useTemplateRef<HTMLHeadingElement>('heading')
// The button that had the focus is gone with its product.
watch(() => products.value.length, (length, previous) => {
  if (length < previous) heading.value?.focus()
}, { flush: 'post' })
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-2">
    <h1 ref="heading" tabindex="-1" class="w-fit text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)]">Favoris</h1>
    <p role="status" class="mt-3 mb-5 text-muted-foreground md:mb-8">
      <template v-if="products.length > 0">{{ products.length }} produit{{ products.length > 1 ? 's' : '' }}</template>
    </p>

    <Alert v-if="error" variant="destructive">
      <AlertTitle>Une erreur réseau est survenue</AlertTitle>
      <AlertDescription class="flex flex-wrap items-center justify-between gap-4">
        <span>Impossible de charger vos favoris pour le moment.</span>
        <Button size="sm" variant="outline" @click="() => refresh()">
          <RotateCw class="size-4" />
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>

    <ProductGrid v-else-if="products.length > 0">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </ProductGrid>

    <EmptyState v-else title="Aucun favori pour le moment" :icon="Heart">
      <p class="text-muted-foreground">Touchez le cœur d'un produit pour le retrouver ici.</p>
      <Button as-child>
        <NuxtLink to="/produits">Voir les produits</NuxtLink>
      </Button>
    </EmptyState>
  </div>
</template>
