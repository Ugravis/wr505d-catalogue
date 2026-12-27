import { describe, expect, it } from 'vitest'
import { getAvailabilityLabel, getCategoryLabel, getShippingLabel, getWarrantyLabel } from '../../app/utils/productLabels'

describe('product labels', () => {
  it.each([
    ['1 week warranty', '1 semaine'],
    ['3 months warranty', '3 mois'],
    ['1 year warranty', '1 an'],
    ['5 year warranty', '5 ans'],
    ['Lifetime warranty', 'À vie'],
    ['No warranty', 'Aucune'],
    ['Limited warranty', 'Limited warranty']
  ])('translates the warranty %s', (value, label) => {
    expect(getWarrantyLabel(value)).toBe(label)
  })

  it.each([
    ['Ships overnight', 'Expédié le lendemain'],
    ['Ships in 1-2 business days', 'Expédié sous 1 à 2 jours ouvrés'],
    ['Ships in 1 month', 'Expédié sous 1 mois'],
    ['Ships someday', 'Ships someday']
  ])('translates the shipping %s', (value, label) => {
    expect(getShippingLabel(value)).toBe(label)
  })

  it('translates categories and availability, and keeps unknown values', () => {
    expect(getCategoryLabel('beauty')).toBe('Beauté')
    expect(getCategoryLabel('toys')).toBe('toys')
    expect(getAvailabilityLabel('Low Stock')).toBe('Stock limité')
    expect(getAvailabilityLabel('Soon')).toBe('Soon')
  })
})
