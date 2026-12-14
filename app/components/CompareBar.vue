<script setup lang="ts">
import { X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useCompareProducts } from '@/composables/useCompareProducts'
import { COMPARE_MAX_PRODUCTS, serializeCompareIds } from '#shared/compare'

const compare = useCompareStore()
const route = useRoute()

const ids = computed(() => compare.ids)
const { results } = useCompareProducts('compare-bar', ids)

const isVisible = computed(() => compare.count > 0 && route.path !== '/comparer')
const compareLink = computed(() => ({ path: '/comparer', query: { ids: serializeCompareIds(compare.ids) } }))

function productTitle(id: number): string {
  const result = results.value.find(item => item.id === id)
  return result?.status === 'ok' ? result.product.title : `Produit ${id}`
}

function thumbnail(id: number): string | undefined {
  const result = results.value.find(item => item.id === id)
  return result?.status === 'ok' ? result.product.thumbnail : undefined
}
</script>

<template>
  <div>
    <p class="sr-only" aria-live="polite" role="status">{{ compare.announcement }}</p>

    <template v-if="isVisible">
      <!-- Spacer so the fixed bar never covers the end of the page. -->
      <div class="h-24" aria-hidden="true" />

      <section
        aria-label="Comparateur de produits"
        class="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 shadow-lg backdrop-blur"
      >
        <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <ul class="flex flex-1 flex-wrap items-center gap-2">
            <li v-for="id in compare.ids" :key="id" class="flex items-center gap-2 rounded-md border bg-background p-1 pr-2">
              <img v-if="thumbnail(id)" :src="thumbnail(id)" alt="" class="size-10 rounded object-cover">
              <span v-else class="size-10 rounded bg-muted" aria-hidden="true" />
              <span class="max-w-32 truncate text-sm">{{ productTitle(id) }}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                class="size-7"
                :aria-label="`Retirer ${productTitle(id)} du comparateur`"
                @click="compare.remove(id)"
              >
                <X class="size-4" />
              </Button>
            </li>
          </ul>

          <p v-if="compare.isFull && compare.announcement" class="w-full text-sm text-muted-foreground sm:w-auto" aria-hidden="true">
            {{ compare.announcement }}
          </p>

          <Button as-child>
            <NuxtLink :to="compareLink">Comparer ({{ compare.count }}/{{ COMPARE_MAX_PRODUCTS }})</NuxtLink>
          </Button>
        </div>
      </section>
    </template>
  </div>
</template>
