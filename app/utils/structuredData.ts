import type { DummyJsonProduct } from '#types/dummyjson'
import { CURRENCY } from './formatPrice'
import { getCategoryLabel } from './productLabels'
import { computeAverageRating } from './reviews'

type JsonValue = string | number | JsonValue[] | { [key: string]: JsonValue | undefined }

/** Escapes `<` so that a value can never close the script element. */
export function serializeJsonLd(data: JsonValue): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}

/** Rich result of a product: https://developers.google.com/search/docs/appearance/structured-data/product */
export function buildProductJsonLd(product: DummyJsonProduct, url: string): JsonValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.title,
    'description': product.description,
    'image': product.images.length > 0 ? product.images : [product.thumbnail],
    'sku': product.sku,
    'category': getCategoryLabel(product.category),
    'brand': product.brand ? { '@type': 'Brand', 'name': product.brand } : undefined,
    'offers': {
      '@type': 'Offer',
      url,
      'price': product.price.toFixed(2),
      'priceCurrency': CURRENCY,
      'availability': `https://schema.org/${product.stock > 0 ? 'InStock' : 'OutOfStock'}`
    },
    // Computed from the reviews shown on the page, as search engines require.
    'aggregateRating': product.reviews.length > 0
      ? { '@type': 'AggregateRating', 'ratingValue': computeAverageRating(product.reviews), 'reviewCount': product.reviews.length }
      : undefined,
    'review': product.reviews.map(review => ({
      '@type': 'Review',
      'author': { '@type': 'Person', 'name': review.reviewerName },
      'datePublished': review.date,
      'reviewBody': review.comment,
      'reviewRating': { '@type': 'Rating', 'ratingValue': review.rating }
    }))
  }
}

export function buildBreadcrumbJsonLd(items: { name: string, url: string }[]): JsonValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': items.map(({ name, url }, index) => ({ '@type': 'ListItem', 'position': index + 1, name, 'item': url }))
  }
}
