import { describe, expect, it } from 'vitest'
import { decodeCompareCookie, isSameSelection, parseCompareIds, serializeCompareIds } from '../../shared/compare'

describe('parseCompareIds', () => {
  it('parses a comma-separated query value', () => {
    expect(parseCompareIds('3,17,42')).toEqual([3, 17, 42])
  })

  it('ignores non-numeric, zero, negative and decimal ids', () => {
    expect(parseCompareIds('abc,0,-4,1.5,7, 9 ,')).toEqual([7, 9])
  })

  it('removes duplicates and keeps the first 3 ids in order', () => {
    expect(parseCompareIds('5,5,2,8,1')).toEqual([5, 2, 8])
  })

  it('accepts repeated query params and numbers', () => {
    expect(parseCompareIds(['4', '6,4'])).toEqual([4, 6])
    expect(parseCompareIds([1, 2])).toEqual([1, 2])
  })

  it('returns an empty list for missing or unexpected values', () => {
    expect(parseCompareIds(undefined)).toEqual([])
    expect(parseCompareIds(null)).toEqual([])
    expect(parseCompareIds({ id: 1 })).toEqual([])
  })
})

describe('serializeCompareIds', () => {
  it('joins ids with commas', () => {
    expect(serializeCompareIds([3, 17, 42])).toBe('3,17,42')
    expect(serializeCompareIds([])).toBe('')
  })
})

describe('isSameSelection', () => {
  it('ignores the order of the ids', () => {
    expect(isSameSelection([1, 2, 3], [3, 1, 2])).toBe(true)
  })

  it('detects different products or sizes', () => {
    expect(isSameSelection([1, 2], [1, 3])).toBe(false)
    expect(isSameSelection([1, 2], [1, 2, 3])).toBe(false)
    expect(isSameSelection([], [1])).toBe(false)
  })
})

describe('decodeCompareCookie', () => {
  const encode = (value: unknown) => encodeURIComponent(JSON.stringify(value))

  it('decodes a valid cookie', () => {
    expect(decodeCompareCookie(encode([3, 17]))).toEqual([3, 17])
  })

  it('sanitizes a cookie with unexpected content', () => {
    expect(decodeCompareCookie(encode([3, 'x', 3, 4, 5, 6]))).toEqual([3, 4, 5])
  })

  it('returns an empty selection for malformed cookies', () => {
    expect(decodeCompareCookie('%E0%A4%A')).toEqual([])
    expect(decodeCompareCookie('not-json')).toEqual([])
  })
})
