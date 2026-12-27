<script setup lang="ts">
import type { NuxtError } from '#app'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import AppTabBar from '@/components/AppTabBar.vue'
import FlowerShape from '@/components/FlowerShape.vue'
import { Button } from '@/components/ui/button'
import { MAIN_CONTENT_ID } from '@/utils/focus'

const props = defineProps<{ error: NuxtError }>()


const isNotFound = computed(() => props.error.statusCode === 404)
const isUnknownProduct = computed(() => props.error.statusMessage === 'Produit introuvable')
const title = computed(() => {
  if (isUnknownProduct.value) return 'Produit introuvable'
  return isNotFound.value ? 'Page introuvable' : 'Une erreur est survenue'
})
const description = computed(() => isNotFound.value
  ? 'L\'adresse est peut-être erronée, ou le contenu n\'est plus disponible.'
  : 'Réessayez dans quelques instants.')

// This page replaces app.vue, so it sets the attributes of the document itself.
useDocumentPreferences()
useSeoMeta({
  title: () => `${title.value} · ChampaShop`,
  robots: 'noindex'
})

function backToProducts() {
  return clearError({ redirect: '/produits' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main :id="MAIN_CONTENT_ID" tabindex="-1" class="mx-auto w-full max-w-[85rem] px-4 md:px-10 flex-1 pt-1">
      <div class="light-surface relative flex min-h-105 flex-col items-center justify-center gap-5 overflow-hidden rounded-[1.875rem] bg-petal px-5 py-12 text-center md:min-h-[34rem] md:rounded-[2.75rem]">
        <FlowerShape petals="fill-white" heart="fill-white" class="absolute top-1/2 left-1/2 size-125 -translate-1/2 md:size-220" />
        <p class="relative font-heading text-8xl leading-none font-extrabold tracking-[-0.04em] md:text-[11rem]" aria-hidden="true">{{ error.statusCode }}</p>
        <h1 class="relative text-3xl md:text-5xl">{{ title }}</h1>
        <p class="relative max-w-md md:text-lg">{{ description }}</p>
        <Button size="lg" class="relative" @click="backToProducts">Voir les produits</Button>
      </div>
    </main>
    <AppFooter />
    <AppTabBar />
  </div>
</template>
