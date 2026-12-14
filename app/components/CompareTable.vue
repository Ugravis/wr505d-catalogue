<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { buildCompareRows } from '@/utils/compareRows'
import type { DummyJsonProduct } from '#types/dummyjson'

const props = defineProps<{
  products: DummyJsonProduct[]
}>()

const onlyDifferences = ref(false)
const canFilter = computed(() => props.products.length > 1)
const rows = computed(() => buildCompareRows(props.products))
const visibleRows = computed(() => onlyDifferences.value && canFilter.value ? rows.value.filter(row => !row.isUniform) : rows.value)
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="text-sm text-muted-foreground">
      Comparaison de {{ products.length }} produit(s). La meilleure valeur de chaque ligne comparable est signalée par un libellé.
    </p>

    <label class="inline-flex w-fit items-center gap-2 text-sm" :class="{ 'opacity-50': !canFilter }">
      <input v-model="onlyDifferences" type="checkbox" class="size-4 accent-primary" :disabled="!canFilter">
      Afficher uniquement les différences
    </label>

    <!-- Only this wrapper scrolls horizontally on small screens, never the page. -->
    <div class="w-full max-w-full overflow-x-auto rounded-lg border">
      <table class="w-full border-collapse text-left text-sm">
        <caption class="sr-only">Comparaison de {{ products.length }} produit(s)</caption>
        <thead>
          <tr class="border-b">
            <th scope="col" class="sticky left-0 z-10 w-32 min-w-32 bg-background px-4 py-3 font-medium">
              Caractéristique
            </th>
            <th v-for="product in products" :key="product.id" scope="col" class="min-w-48 px-4 py-3 align-top font-semibold">
              <NuxtLink :to="`/produits/${product.id}`" class="hover:underline">{{ product.title }}</NuxtLink>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-b">
            <th scope="row" class="sticky left-0 z-10 bg-background px-4 py-3 font-medium">Image</th>
            <td v-for="product in products" :key="product.id" class="px-4 py-3">
              <img :src="product.thumbnail" :alt="product.title" loading="lazy" class="size-28 rounded-md bg-muted object-cover">
            </td>
          </tr>
          <tr v-for="row in visibleRows" :key="row.key" class="border-b last:border-b-0">
            <th scope="row" class="sticky left-0 z-10 bg-background px-4 py-3 font-medium">{{ row.label }}</th>
            <td v-for="cell in row.cells" :key="cell.productId" class="px-4 py-3 align-top">
              <div class="flex flex-col items-start gap-1">
                <span :class="{ 'font-semibold': cell.isBest }">{{ cell.display }}</span>
                <Badge v-if="cell.isBest && row.bestLabel" variant="secondary" class="border-green-600 text-green-700 dark:text-green-400">
                  {{ row.bestLabel }}
                </Badge>
              </div>
            </td>
          </tr>
          <tr v-if="visibleRows.length === 0">
            <td :colspan="products.length + 1" class="px-4 py-6 text-center text-muted-foreground">
              Ces produits ont des caractéristiques identiques.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
