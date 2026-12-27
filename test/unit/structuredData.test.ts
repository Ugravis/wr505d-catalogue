import { describe, expect, it } from 'vitest'
import type { DummyJsonProduct } from '../../types/dummyjson'
import { buildBreadcrumbJsonLd, buildProductJsonLd, serializeJsonLd } from '../../app/utils/structuredData'

const product: DummyJsonProduct = {
  id: 1,
  title: 'Mascara',
  description: 'A mascara',
  category: 'beauty',
  price: 9.9,
  discountPercentage: 0,
  rating: 4,
  stock: 5,
  tags: [],
  brand: 'Essence',
  sku: 'SKU-1',
  weight: 1,
  dimensions: { width: 1, height: 1, depth: 1 },
  warrantyInformation: '',
  shippingInformation: '',
  availabilityStatus: 'In Stock',
  reviews: [
    { rating: 5, comment: 'Great', date: '2025-04-30', reviewerName: 'Ada' },
    { rating: 3, comment: 'Fine', date: '2025-04-30', reviewerName: 'Alan' }
  ],
  returnPolicy: '',
  minimumOrderQuantity: 1,
  meta: { createdAt: '', updatedAt: '', barcode: '', qrCode: '' },
  images: ['https://cdn.test/1.webp'],
  thumbnail: 'https://cdn.test/thumb.webp'
}

describe('buildProductJsonLd', () => {
  it('describes the offer and the reviews', () => {
    expect(buildProductJsonLd(product, 'https://shop.test/produits/1')).toMatchObject({
      '@type': 'Product',
      'category': 'Beauté',
      'offers': { price: '9.90', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
      'aggregateRating': { ratingValue: 4, reviewCount: 2 }
    })
  })

  it('leaves out what the product does not have', () => {
    const data = JSON.parse(serializeJsonLd(buildProductJsonLd({ ...product, brand: undefined, stock: 0, reviews: [], images: [] }, '')))
    expect(data).not.toHaveProperty('brand')
    expect(data).not.toHaveProperty('aggregateRating')
    expect(data.image).toEqual([product.thumbnail])
    expect(data.offers.availability).toBe('https://schema.org/OutOfStock')
  })
})

describe('serializeJsonLd', () => {
  it('cannot close the script element', () => {
    const json = serializeJsonLd({ name: '</script>' })
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ name: '</script>' })
  })
})

describe('buildBreadcrumbJsonLd', () => {
  it('numbers the items from 1', () => {
    expect(buildBreadcrumbJsonLd([{ name: 'Produits', url: '/produits' }])).toMatchObject({ itemListElement: [{ position: 1, name: 'Produits', item: '/produits' }] })
  })
})
