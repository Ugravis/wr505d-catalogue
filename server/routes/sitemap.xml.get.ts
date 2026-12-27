import { DEFAULT_SORT } from '#shared/products'
import { buildSitemap } from '#shared/sitemap'

export default defineEventHandler(async (event) => {
  const [products, categories] = await Promise.all([getUpstreamProducts('', '', DEFAULT_SORT), getUpstreamCategories()])
  const paths = [
    '/produits',
    ...categories.map(category => `/produits?category=${encodeURIComponent(category.slug)}`),
    ...products.map(product => `/produits/${product.id}`)
  ]

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return buildSitemap(paths.map(path => new URL(path, getSiteUrl(event)).href))
})
