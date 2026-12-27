import { describe, expect, it } from 'vitest'
import { findCategories } from '../../app/utils/searchSuggestions'

const categories = ['Beauté', 'Chaussures femme', 'Chaussures homme'].map(name => ({ slug: name, name, url: '' }))

describe('findCategories', () => {
  it('ignores the case and the accents', () => {
    expect(findCategories(categories, ' BEAUTE ', 2).map(({ name }) => name)).toEqual(['Beauté'])
  })

  it('limits the results and returns nothing without a search', () => {
    expect(findCategories(categories, 'chaussures', 1)).toHaveLength(1)
    expect(findCategories(categories, '  ', 2)).toEqual([])
  })
})
