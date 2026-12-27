import type { DummyJsonProduct } from '#types/dummyjson'
import { formatPrice } from './formatPrice'
import { getAvailabilityLabel, getCategoryLabel, getShippingLabel, getWarrantyLabel } from './productLabels'

type BestRule = { prefer: 'min' | 'max', value: (product: DummyJsonProduct) => number, label: string }

export interface CompareRowDefinition {
  key: string
  label: string
  display: (product: DummyJsonProduct) => string
  best?: BestRule
}

export interface CompareCell {
  productId: number
  display: string
  isBest: boolean
}

export interface CompareRow {
  key: string
  label: string
  bestLabel?: string
  cells: CompareCell[]
  /** Every product shows the same value: hidden by "only differences". */
  isUniform: boolean
}

const numberFormatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const formatNumber = (value: number) => numberFormatter.format(value)

/** Characteristics shown as table rows; image and title are rendered by the table header. */
export const COMPARE_ROWS: CompareRowDefinition[] = [
  {
    key: 'price',
    label: 'Prix',
    display: product => formatPrice(product.price),
    best: { prefer: 'min', value: product => product.price, label: 'Meilleur prix' }
  },
  {
    key: 'discount',
    label: 'Remise',
    display: product => `${formatNumber(product.discountPercentage)} %`,
    best: { prefer: 'max', value: product => product.discountPercentage, label: 'Meilleure remise' }
  },
  {
    key: 'rating',
    label: 'Note',
    display: product => `${formatNumber(product.rating)} / 5`,
    best: { prefer: 'max', value: product => product.rating, label: 'Meilleure note' }
  },
  { key: 'availability', label: 'Disponibilité', display: product => getAvailabilityLabel(product.availabilityStatus) },
  {
    key: 'stock',
    label: 'Stock',
    display: product => `${product.stock}`,
    best: { prefer: 'max', value: product => product.stock, label: 'Stock le plus élevé' }
  },
  { key: 'brand', label: 'Marque', display: product => product.brand ?? '—' },
  { key: 'category', label: 'Catégorie', display: product => getCategoryLabel(product.category) },
  { key: 'weight', label: 'Poids', display: product => `${formatNumber(product.weight)} kg` },
  {
    key: 'dimensions',
    label: 'Dimensions (l × h × p)',
    display: ({ dimensions }) => `${formatNumber(dimensions.width)} × ${formatNumber(dimensions.height)} × ${formatNumber(dimensions.depth)} cm`
  },
  { key: 'warranty', label: 'Garantie', display: product => getWarrantyLabel(product.warrantyInformation) },
  { key: 'shipping', label: 'Livraison', display: product => getShippingLabel(product.shippingInformation) }
]

function bestValue(products: DummyJsonProduct[], rule: BestRule): number | null {
  const values = products.map(rule.value)
  // With a single product, or when everybody ties, there is no "best" to highlight.
  if (values.length < 2 || values.every(value => value === values[0])) return null
  return rule.prefer === 'min' ? Math.min(...values) : Math.max(...values)
}

export function buildCompareRows(products: DummyJsonProduct[], definitions: CompareRowDefinition[] = COMPARE_ROWS): CompareRow[] {
  return definitions.map((definition) => {
    const best = definition.best ? bestValue(products, definition.best) : null
    const cells = products.map(product => ({
      productId: product.id,
      display: definition.display(product),
      isBest: best !== null && definition.best?.value(product) === best
    }))

    return {
      key: definition.key,
      label: definition.label,
      bestLabel: definition.best?.label,
      cells,
      isUniform: cells.every(cell => cell.display === cells[0]?.display)
    }
  })
}
