import { describe, expect, it } from 'vitest'
import type { DummyJsonProduct } from '../../types/dummyjson'
import { buildCompareRows } from '../../app/utils/compareRows'

function product(overrides: Partial<DummyJsonProduct>): DummyJsonProduct {
  return {
    id: 1,
    title: 'Produit',
    price: 10,
    discountPercentage: 5,
    rating: 4,
    availabilityStatus: 'In Stock',
    stock: 10,
    brand: 'Marque',
    category: 'beauty',
    weight: 2,
    dimensions: { width: 1, height: 2, depth: 3 },
    warrantyInformation: '1 year warranty',
    shippingInformation: 'Ships in 1 week',
    ...overrides
  } as DummyJsonProduct
}

function row(rows: ReturnType<typeof buildCompareRows>, key: string) {
  const found = rows.find(item => item.key === key)
  if (!found) throw new Error(`Missing row ${key}`)
  return found
}

describe('buildCompareRows', () => {
  const products = [
    product({ id: 1, price: 30, rating: 4.5, stock: 3 }),
    product({ id: 2, price: 10, rating: 3, stock: 50 }),
    product({ id: 3, price: 20, rating: 4.5, stock: 8 })
  ]
  const rows = buildCompareRows(products)

  it('flags the lowest price with a text label', () => {
    const price = row(rows, 'price')
    expect(price.bestLabel).toBe('Meilleur prix')
    expect(price.cells.map(cell => cell.isBest)).toEqual([false, true, false])
  })

  it('flags the highest rating, ties included', () => {
    expect(row(rows, 'rating').cells.map(cell => cell.isBest)).toEqual([true, false, true])
  })

  it('flags the highest stock', () => {
    expect(row(rows, 'stock').cells.map(cell => cell.isBest)).toEqual([false, true, false])
  })

  it('does not flag anything when every value is equal', () => {
    expect(row(rows, 'discount').cells.some(cell => cell.isBest)).toBe(false)
  })

  it('does not flag a best value for a single product', () => {
    expect(row(buildCompareRows([products[0]!]), 'price').cells[0]?.isBest).toBe(false)
  })

  it('marks rows where every product has the same value as uniform', () => {
    expect(row(rows, 'brand').isUniform).toBe(true)
    expect(row(rows, 'price').isUniform).toBe(false)
  })

  it('formats dimensions as width × height × depth and missing brands as a dash', () => {
    const [single] = buildCompareRows([product({ brand: undefined, dimensions: { width: 23.17, height: 14.4, depth: 28 } })])
      .filter(item => item.key === 'dimensions')
    expect(single?.cells[0]?.display).toBe('23,17 × 14,4 × 28 cm')
    expect(row(buildCompareRows([product({ brand: undefined })]), 'brand').cells[0]?.display).toBe('—')
  })

  it('never flags a row without a comparison rule', () => {
    expect(row(rows, 'category').bestLabel).toBeUndefined()
  })
})
