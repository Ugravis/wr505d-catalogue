import type { DummyJsonProductSummary } from '#types/dummyjson'
import { serializeRecentlyViewed } from '#shared/utils/recentlyViewed'

/** Loads the summaries of `ids` in one BFF request; no request at all for an empty list. */
export function useRecentlyViewedProducts(ids: Ref<number[]>) {
  const asyncData = useAsyncData<DummyJsonProductSummary[]>(
    () => `recently-viewed-${serializeRecentlyViewed(ids.value)}`,
    () => ids.value.length === 0
      ? Promise.resolve([])
      : $fetch<DummyJsonProductSummary[]>('/api/products/summaries', { query: { ids: serializeRecentlyViewed(ids.value) } }),
    { default: () => [] }
  )

  return {
    products: asyncData.data,
    /** Thenable to `await` so SSR waits for the list. */
    ready: asyncData
  }
}
