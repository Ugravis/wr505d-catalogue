import type { DummyJsonProduct } from '#types/dummyjson'

export default defineEventHandler(async (event): Promise<DummyJsonProduct> => {
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id < 1) {
    throw createError({ statusCode: 404, statusMessage: 'Produit introuvable' })
  }

  const product = await getUpstreamProduct(id)
  return useRuntimeConfig(event).demoReviews ? { ...product, reviews: await getDemoReviews() } : product
})
