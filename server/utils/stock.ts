import { hasStatusCode } from '#shared/errors'

/** Stock of each product, fetched in parallel. Products that no longer exist are left out. */
export async function getStockById(productIds: number[]): Promise<Record<number, number>> {
  const entries = await Promise.all([...new Set(productIds)].map(async (id) => {
    try {
      const { stock } = await getUpstreamProduct(id)
      return [[id, stock] as const]
    } catch (error) {
      if (hasStatusCode(error, 404)) return []
      throw error
    }
  }))

  return Object.fromEntries(entries.flat())
}
