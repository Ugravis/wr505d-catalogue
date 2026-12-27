<script setup lang="ts">
import { ArrowLeft, RotateCw, ShieldCheck, ShoppingCart, Truck } from '@lucide/vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import CompareToggle from '@/components/CompareToggle.vue'
import FavoriteToggle from '@/components/FavoriteToggle.vue'
import MobileActionBar from '@/components/MobileActionBar.vue'
import ProductGallery from '@/components/ProductGallery.vue'
import ProductPromoBadges from '@/components/ProductPromoBadges.vue'
import ProductRating from '@/components/ProductRating.vue'
import ProductReviews from '@/components/ProductReviews.vue'
import ProductStock from '@/components/ProductStock.vue'
import RecentlyViewed from '@/components/RecentlyViewed.vue'
import SimilarProducts from '@/components/SimilarProducts.vue'
import { useProduct } from '@/composables/useProduct'
import { getCategoryToneClass } from '@/utils/categoryTone'
import { getCategoryLabel, getShippingLabel, getWarrantyLabel } from '@/utils/productLabels'
import { formatPrice } from '@/utils/formatPrice'
import { omitReviewParams } from '@/utils/reviews'
import { buildBreadcrumbJsonLd, buildProductJsonLd, serializeJsonLd } from '@/utils/structuredData'
import { getStockStatus } from '#shared/stock'

const route = useRoute()
const id = Number(route.params.id)

function throwNotFound(): never {
  throw createError({ statusCode: 404, statusMessage: 'Produit introuvable', fatal: true })
}

if (!Number.isInteger(id) || id < 1) throwNotFound()

const { product, notFound, hasError, refresh, ready } = useProduct(id)
await ready

if (notFound.value) throwNotFound()

// Recorded during SSR too, so the updated cookie is sent with the page.
// Only a loaded product counts: never a 404 nor a network error.
if (product.value) useRecentlyViewedStore().record(id)

const cart = useCartStore()
const quantityInput = ref<string | number>(1)
const addToCartError = ref('')
const addedToCart = ref(false)

const isOutOfStock = computed(() => product.value != null && getStockStatus(product.value.stock).kind === 'out')

watch(product, () => {
  quantityInput.value = 1
  addToCartError.value = ''
  addedToCart.value = false
})

function addToCart() {
  if (!product.value) return

  const quantity = Math.max(1, Math.floor(Number(quantityInput.value)) || 1)
  const result = cart.addItem(product.value.id, product.value.stock, quantity)
  if (result.success) {
    addToCartError.value = ''
    addedToCart.value = true
  } else {
    addedToCart.value = false
    addToCartError.value = result.message
  }
}
const images = computed(() => {
  if (!product.value) return []
  return product.value.images.length > 0 ? product.value.images : [product.value.thumbnail]
})

const canonicalPath = `/produits/${id}`
useCanonical(canonicalPath)
useSeoMeta({
  title: () => product.value?.title ?? 'Produit',
  description: () => product.value?.description ?? '',
  ogTitle: () => product.value?.title ?? 'Produit',
  ogDescription: () => product.value?.description ?? '',
  ogImage: () => images.value[0]
})

const toSiteUrl = useSiteUrl()
useHead({
  script: computed(() => product.value
    ? [
        buildProductJsonLd(product.value, toSiteUrl(canonicalPath)),
        buildBreadcrumbJsonLd([
          { name: 'Produits', url: toSiteUrl('/produits') },
          { name: getCategoryLabel(product.value.category), url: toSiteUrl(`/produits?category=${product.value.category}`) },
          { name: product.value.title, url: toSiteUrl(canonicalPath) }
        ])
      ].map(data => ({ type: 'application/ld+json', innerHTML: serializeJsonLd(data) }))
    : [])
})
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 relative md:pt-1">
    <NuxtLink
      :to="{ path: '/produits', query: omitReviewParams(route.query) }"
      class="inline-flex items-center gap-2 font-semibold hover:underline max-md:absolute max-md:top-2.5 max-md:left-3.5 max-md:z-10 max-md:size-11 max-md:justify-center max-md:rounded-full max-md:bg-background md:mb-2 md:min-h-11"
    >
      <ArrowLeft class="size-5" aria-hidden="true" />
      <span class="max-md:sr-only">Retour au catalogue</span>
    </NuxtLink>

    <Alert v-if="hasError" variant="destructive" class="max-md:mt-18">
      <AlertTitle>Une erreur réseau est survenue</AlertTitle>
      <AlertDescription class="flex flex-wrap items-center justify-between gap-4">
        <span>Impossible de charger ce produit pour le moment.</span>
        <Button size="sm" variant="outline" @click="() => refresh()">
          <RotateCw class="size-4" />
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>

    <article v-else-if="product" class="grid gap-5 md:grid-cols-2 md:gap-8 lg:gap-14">
      <div class="relative max-md:-mx-4">
        <ProductGallery
          :images="images"
          :alt="product.title"
          :tone-class="getCategoryToneClass(product.category)"
          class="rounded-b-[2.25rem] md:h-full md:rounded-[2.75rem]"
        />
        <div class="absolute top-2.5 right-3.5 flex gap-2 md:top-5 md:right-5">
          <FavoriteToggle :product-id="product.id" :product-title="product.title" />
          <CompareToggle :product-id="product.id" :product-title="product.title" icon-only class="md:hidden" />
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-4 md:justify-center md:gap-5 md:py-6">
        <div>
          <p v-if="product.brand" class="mb-1 font-bold text-muted-foreground md:mb-2">{{ product.brand }}</p>
          <h1 class="text-4xl leading-none wrap-break-word md:text-[clamp(2.5rem,4.6vw,4rem)]">{{ product.title }}</h1>
        </div>

        <div class="flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <p class="font-heading text-[2.5rem] leading-none font-extrabold tracking-[-0.03em] max-md:hidden">{{ formatPrice(product.price) }}</p>
          <div class="flex flex-wrap gap-2">
            <Badge class="light-surface border-transparent bg-butter text-foreground">
              <ProductRating :rating="product.rating" class="text-[0.8125rem] font-bold">/ 5</ProductRating>
            </Badge>
            <ProductStock :stock="product.stock" class="border-border" />
            <ProductPromoBadges :product="product" />
          </div>
        </div>

        <!-- The texts of DummyJSON are in English. -->
        <p lang="en" class="max-w-prose md:text-lg">{{ product.description }}</p>

        <MobileActionBar class="flex-wrap gap-y-1.5 md:gap-y-3">
          <!-- Always rendered: a live region must exist before its content changes to be announced. -->
          <div role="status" class="w-full md:order-last">
            <p v-if="addToCartError" class="font-semibold text-destructive">{{ addToCartError }}</p>
            <p v-else-if="addedToCart" class="flex items-center justify-between gap-3 font-semibold">
              Ajouté au panier.
              <NuxtLink to="/panier" class="inline-flex min-h-11 items-center underline underline-offset-4 md:hidden">Voir le panier</NuxtLink>
            </p>
          </div>

          <p class="font-heading text-[1.375rem] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap md:hidden">{{ formatPrice(product.price) }}</p>
          <div class="flex flex-col gap-1" :class="{ 'max-md:hidden': isOutOfStock }">
            <label for="quantity" class="text-sm font-semibold max-md:sr-only">Quantité</label>
            <Input
              id="quantity"
              v-model="quantityInput"
              type="number"
              min="1"
              :max="product.stock"
              class="w-16 px-0 text-center font-bold md:h-14 md:w-24 md:text-lg"
              :disabled="isOutOfStock"
            />
          </div>
          <Button class="flex-1 max-md:px-3 md:h-14 md:self-end md:text-lg" :disabled="isOutOfStock" @click="addToCart">
            <ShoppingCart class="size-5.5 max-md:hidden" aria-hidden="true" />
            <span v-if="isOutOfStock">Rupture de stock</span>
            <span v-else>Ajouter<span class="max-md:sr-only"> au panier</span></span>
          </Button>
          <CompareToggle :product-id="product.id" :product-title="product.title" class="self-end text-base max-md:hidden" />
        </MobileActionBar>

        <ul class="grid grid-cols-2 gap-2 md:gap-3">
          <li class="light-surface flex flex-col gap-2 rounded-3xl bg-lilac p-4 md:rounded-[1.75rem] md:p-5">
            <ShieldCheck class="size-6 shrink-0 md:size-7" aria-hidden="true" />
            <div>
              <p class="font-bold">Garantie</p>
              <p>{{ getWarrantyLabel(product.warrantyInformation) }}</p>
            </div>
          </li>
          <li class="light-surface flex flex-col gap-2 rounded-3xl bg-sky p-4 md:rounded-[1.75rem] md:p-5">
            <Truck class="size-6 shrink-0 md:size-7" aria-hidden="true" />
            <div>
              <p class="font-bold">Livraison</p>
              <p>{{ getShippingLabel(product.shippingInformation) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </article>

    <ProductReviews v-if="product" :reviews="product.reviews" class="mt-12 md:mt-18" />

    <SimilarProducts v-if="product" :product-id="product.id" :category="product.category" class="mt-12 md:mt-18" />

    <RecentlyViewed :exclude-id="id" class="mt-12 md:mt-18" />
  </div>
</template>
