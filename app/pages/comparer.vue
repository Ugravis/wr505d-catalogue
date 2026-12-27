<script setup lang="ts">
import { GitCompareArrows, Link2, RotateCw } from '@lucide/vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import CompareTable from '@/components/CompareTable.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useCompareProducts } from '@/composables/useCompareProducts'
import { isSameSelection, parseCompareIds, serializeCompareIds } from '#shared/compare'

useSeoMeta({
  title: 'Comparateur de produits',
  description: 'Comparez jusqu\'à 3 produits côte à côte : prix, remise, note, stock, dimensions, garantie et livraison.'
})

useCanonical('/comparer')

const route = useRoute()
const compare = useCompareStore()

// The URL is the source of truth: a shared link shows the same products to anyone, in SSR.
const rawIds = computed(() => route.query.ids)
const requestedIds = computed(() => parseCompareIds(rawIds.value))

const { results, products, failedIds, missingIds, refresh, ready } = useCompareProducts('compare-page', requestedIds)
await ready

const displayedIds = computed(() => requestedIds.value.filter(id => !missingIds.value.includes(id)))

/** Rewrites the URL without invalid, unknown, duplicated or extra ids (never a 500). */
async function normalizeUrl() {
  const canonical = serializeCompareIds(displayedIds.value)
  const raw = rawIds.value
  if (raw === canonical || (raw === undefined && canonical === '')) return
  await navigateTo({ path: '/comparer', query: canonical ? { ids: canonical } : {} }, { replace: true })
}

await normalizeUrl()
watch(results, normalizeUrl)

const ownSelectionLink = computed(() => ({ path: '/comparer', query: { ids: serializeCompareIds(compare.ids) } }))
const showReplacePrompt = computed(() => displayedIds.value.length > 0 && !isSameSelection(compare.ids, displayedIds.value))

function replaceSelection() {
  compare.replace(displayedIds.value)
  compare.announce('Votre sélection a été remplacée par celle de ce lien.')
}

const requestUrl = useRequestURL()
const shareUrl = computed(() => new URL(route.fullPath, requestUrl.origin).href)
const copyStatus = ref<'idle' | 'copied' | 'fallback'>('idle')
const fallbackInput = ref<HTMLInputElement | null>(null)

watch(shareUrl, () => {
  copyStatus.value = 'idle'
})

async function copyLink() {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(shareUrl.value)
      copyStatus.value = 'copied'
      return
    } catch {
      // Permission denied or insecure context: fall through to the manual copy.
    }
  }

  copyStatus.value = 'fallback'
  await nextTick()
  fallbackInput.value?.focus()
  fallbackInput.value?.select()
}
</script>

<template>
  <div class="mx-auto w-full min-w-0 max-w-[85rem] px-4 pt-2 md:px-10">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-4 md:mb-8">
      <h1 class="text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)]">Comparateur de produits</h1>
      <Button v-if="products.length > 0" type="button" variant="outline" size="sm" @click="copyLink">
        <Link2 class="size-4" aria-hidden="true" />
        Copier le lien
      </Button>
    </div>

    <div aria-live="polite" role="status">
      <p v-if="copyStatus === 'copied'" class="mb-4 font-semibold">Lien copié dans le presse-papiers.</p>
      <div v-else-if="copyStatus === 'fallback'" class="mb-4 flex flex-col gap-1.5">
        <label for="share-url" class="text-muted-foreground">
          Copie automatique indisponible : sélectionnez le lien ci-dessous et copiez-le (Ctrl+C).
        </label>
        <input
          id="share-url"
          ref="fallbackInput"
          :value="shareUrl"
          readonly
          class="h-12 w-full rounded-full border-[1.5px] border-input bg-background px-5"
        >
      </div>
    </div>

    <Alert v-if="showReplacePrompt" class="mb-6">
      <GitCompareArrows class="size-4" />
      <AlertTitle>Cette sélection diffère de la vôtre</AlertTitle>
      <AlertDescription class="flex flex-wrap items-center justify-between gap-3">
        <span>Vous consultez une comparaison partagée. Votre propre sélection n'a pas été modifiée.</span>
        <Button type="button" size="sm" variant="outline" @click="replaceSelection">
          Remplacer ma sélection par celle-ci
        </Button>
      </AlertDescription>
    </Alert>

    <Alert v-if="failedIds.length > 0" variant="destructive" class="mb-6">
      <AlertTitle>Certains produits n'ont pas pu être chargés</AlertTitle>
      <AlertDescription class="flex flex-wrap items-center justify-between gap-3">
        <span>{{ failedIds.length }} produit(s) indisponible(s) pour le moment ; les autres sont affichés.</span>
        <Button type="button" size="sm" variant="outline" @click="() => refresh()">
          <RotateCw class="size-4" />
          Réessayer
        </Button>
      </AlertDescription>
    </Alert>

    <CompareTable v-if="products.length > 0" :products="products" />

    <EmptyState v-else-if="failedIds.length === 0" title="Aucun produit à comparer" :icon="GitCompareArrows">
      <div class="flex flex-wrap justify-center gap-2">
        <Button as-child>
          <NuxtLink to="/produits">Voir le catalogue</NuxtLink>
        </Button>
        <Button v-if="compare.count > 0" as-child variant="ghost">
          <NuxtLink :to="ownSelectionLink">Voir ma sélection ({{ compare.count }})</NuxtLink>
        </Button>
      </div>
    </EmptyState>
  </div>
</template>
