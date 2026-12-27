<script setup lang="ts">
import { X } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { useCompareProducts } from '@/composables/useCompareProducts'
import { COMPARE_MAX_PRODUCTS, serializeCompareIds } from '#shared/compare'

const compare = useCompareStore()
const route = useRoute()

const ids = computed(() => compare.ids)
const { results } = useCompareProducts('compare-bar', ids)

const isVisible = computed(() => compare.count > 0 && route.path !== '/comparer')
const compareLink = computed(() => ({ path: '/comparer', query: { ids: serializeCompareIds(compare.ids) } }))

const TOAST_DURATION_MS = 5000
const isToastVisible = ref(false)
const { start: startToastTimer } = useTimeoutFn(() => {
  isToastVisible.value = false
}, TOAST_DURATION_MS, { immediate: false })

watch(() => compare.announcement, (message) => {
  isToastVisible.value = message !== ''
  if (message) startToastTimer()
})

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

    <!-- On mobile the tab bar replaces the bar below: a refused product still needs a visible reason. -->
    <p
      v-if="isToastVisible"
      aria-hidden="true"
      class="fixed inset-x-4 bottom-24 z-50 rounded-3xl bg-primary px-5 py-3.5 text-center font-semibold text-primary-foreground md:hidden"
    >
      {{ compare.announcement }}
    </p>

    <div v-if="isVisible" class="max-md:hidden">
      <!-- Spacer so the fixed bar never covers the end of the page. -->
      <div class="light-surface h-28 bg-petal" aria-hidden="true" />

      <section
        aria-label="Comparateur de produits"
        class="fixed inset-x-6 bottom-5 z-40 mx-auto max-w-5xl rounded-[2rem] bg-[#35113b] p-3 text-white"
      >
        <div class="flex flex-wrap items-center gap-3">
          <ul class="flex flex-1 flex-wrap items-center gap-2">
            <li v-for="id in compare.ids" :key="id" class="flex items-center gap-2 rounded-full bg-white/12 p-1">
              <span class="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white p-1">
                <img v-if="thumbnail(id)" :src="thumbnail(id)" alt="" class="size-full object-contain">
              </span>
              <span class="max-w-32 truncate text-[0.9375rem] font-semibold">{{ productTitle(id) }}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                class="text-white hover:bg-white/20 hover:text-white"
                :aria-label="`Retirer ${productTitle(id)} du comparateur`"
                @click="compare.remove(id)"
              >
                <X class="size-4.5" />
              </Button>
            </li>
          </ul>

          <p v-if="compare.isFull && compare.announcement" class="order-first w-full px-3 pt-1 text-center font-semibold" aria-hidden="true">
            {{ compare.announcement }}
          </p>

          <Button as-child class="light-surface bg-sun text-foreground hover:bg-sun/85">
            <NuxtLink :to="compareLink">Comparer ({{ compare.count }}/{{ COMPARE_MAX_PRODUCTS }})</NuxtLink>
          </Button>
        </div>
      </section>
    </div>
  </div>
</template>
