import type { DummyJsonProduct } from '#types/dummyjson'
import { hasStatusCode } from '#shared/errors'

export type CompareProductResult =
  | { id: number, status: 'ok', product: DummyJsonProduct }
  | { id: number, status: 'not-found' }
  | { id: number, status: 'error' }

async function fetchCompareProduct(id: number): Promise<CompareProductResult> {
  try {
    return { id, status: 'ok', product: await $fetch<DummyJsonProduct>(`/api/products/${id}`) }
  } catch (error) {
    return { id, status: hasStatusCode(error, 404) ? 'not-found' : 'error' }
  }
}

/**
 * Loads the products in parallel; each failure is captured per product so one
 * missing or failing product never prevents the others from being displayed.
 */
export function useCompareProducts(key: string, ids: Ref<number[]>) {
  const asyncData = useAsyncData<CompareProductResult[]>(
    () => `${key}-${ids.value.join(',')}`,
    () => Promise.all(ids.value.map(fetchCompareProduct)),
    { default: () => [] }
  )

  const results = asyncData.data
  const products = computed(() => results.value.flatMap(result => result.status === 'ok' ? [result.product] : []))
  const failedIds = computed(() => results.value.flatMap(result => result.status === 'error' ? [result.id] : []))
  const missingIds = computed(() => results.value.flatMap(result => result.status === 'not-found' ? [result.id] : []))

  return {
    results,
    products,
    failedIds,
    missingIds,
    pending: asyncData.pending,
    refresh: asyncData.refresh,
    /** Thenable to `await` in a page so SSR waits for the products. */
    ready: asyncData
  }
}
