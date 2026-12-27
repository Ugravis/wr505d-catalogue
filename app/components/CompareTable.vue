<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { getCategoryToneClass } from '@/utils/categoryTone'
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
    <p class="text-muted-foreground">
      Comparaison de {{ products.length }} produit(s). La meilleure valeur de chaque ligne comparable est signalée par un libellé.
    </p>

    <label class="inline-flex w-fit min-h-11 items-center gap-2.5 font-semibold" :class="{ 'opacity-50': !canFilter }">
      <input v-model="onlyDifferences" type="checkbox" class="size-5 accent-primary" :disabled="!canFilter">
      Afficher uniquement les différences
    </label>

    <!-- Only this wrapper scrolls horizontally on small screens, never the page. -->
    <div class="w-full max-w-full overflow-x-auto rounded-[1.625rem] border-[1.5px] md:rounded-[2rem]">
      <table class="w-full border-collapse text-left">
        <caption class="sr-only">Comparaison de {{ products.length }} produit(s)</caption>
        <thead>
          <tr class="border-b">
            <th scope="col" class="sticky left-0 z-10 w-30 min-w-30 bg-background px-3 py-4 text-[0.9375rem] font-semibold md:w-52 md:px-6 md:text-base">
              Caractéristique
            </th>
            <th v-for="product in products" :key="product.id" scope="col" class="min-w-44 px-4 py-4 align-top font-heading text-lg leading-tight font-extrabold tracking-[-0.02em] md:min-w-60 md:text-2xl">
              <NuxtLink :to="`/produits/${product.id}`" class="hover:underline">{{ product.title }}</NuxtLink>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-b">
            <th scope="row" class="sticky left-0 z-10 bg-background px-3 py-4 text-[0.9375rem] font-semibold md:px-6 md:text-base">Image</th>
            <td v-for="product in products" :key="product.id" class="px-4 py-4">
              <div class="grid size-36 place-items-center rounded-3xl p-3.5 md:size-48 md:rounded-[1.75rem]" :class="getCategoryToneClass(product.category)">
                <img :src="product.thumbnail" :alt="product.title" loading="lazy" width="164" height="164" class="size-full object-contain">
              </div>
            </td>
          </tr>
          <tr v-for="row in visibleRows" :key="row.key" class="border-b last:border-b-0">
            <th scope="row" class="sticky left-0 z-10 bg-background px-3 py-4 text-[0.9375rem] font-semibold md:px-6 md:text-base">{{ row.label }}</th>
            <td v-for="cell in row.cells" :key="cell.productId" class="px-4 py-4 align-top">
              <div class="flex flex-col items-start gap-1">
                <span :class="{ 'font-bold': cell.isBest }">{{ cell.display }}</span>
                <Badge v-if="cell.isBest && row.bestLabel" class="light-surface border-transparent bg-mint text-foreground">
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
