import { describe, expect, it } from 'vitest'
import {
  RECENTLY_VIEWED_MAX,
  decodeRecentlyViewedCookie,
  encodeRecentlyViewedCookie,
  parseRecentlyViewed,
  pushRecentlyViewed,
  serializeRecentlyViewed
} from '../../shared/utils/recentlyViewed'

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

describe('pushRecentlyViewed', () => {
  it('adds the product at the head of the list', () => {
    expect(pushRecentlyViewed([], 7)).toEqual([7])
    expect(pushRecentlyViewed([3, 2, 1], 4)).toEqual([4, 3, 2, 1])
  })

  it('moves an already viewed product back to the head without duplicating it', () => {
    expect(pushRecentlyViewed([3, 2, 1], 2)).toEqual([2, 3, 1])
    expect(pushRecentlyViewed([3, 2, 1], 3)).toEqual([3, 2, 1])
  })

  it('keeps at most 10 products, dropping the oldest', () => {
    const full = range(1, RECENTLY_VIEWED_MAX)
    expect(pushRecentlyViewed(full, 42)).toEqual([42, ...range(1, RECENTLY_VIEWED_MAX - 1)])
  })

  it('does not drop anything when a full list re-views one of its products', () => {
    const full = range(1, RECENTLY_VIEWED_MAX)
    expect(pushRecentlyViewed(full, RECENTLY_VIEWED_MAX)).toEqual([RECENTLY_VIEWED_MAX, ...range(1, RECENTLY_VIEWED_MAX - 1)])
  })

  it('ignores invalid ids and never mutates its input', () => {
    const ids = [2, 1]
    expect(pushRecentlyViewed(ids, 0)).toEqual([2, 1])
    expect(pushRecentlyViewed(ids, -3)).toEqual([2, 1])
    expect(pushRecentlyViewed(ids, 1.5)).toEqual([2, 1])
    expect(pushRecentlyViewed(ids, Number.NaN)).toEqual([2, 1])
    pushRecentlyViewed(ids, 9)
    expect(ids).toEqual([2, 1])
  })
})

describe('parseRecentlyViewed', () => {
  it('parses ids in their stored order (most recent first)', () => {
    expect(parseRecentlyViewed('12,5,3')).toEqual([12, 5, 3])
  })

  it('treats an empty string as an empty history', () => {
    expect(parseRecentlyViewed('')).toEqual([])
  })

  it('collapses duplicates, keeping their most recent position', () => {
    expect(parseRecentlyViewed('5,5,5')).toEqual([5])
    expect(parseRecentlyViewed('4,9,4,1')).toEqual([4, 9, 1])
  })

  it('keeps only the 10 most recent ids', () => {
    expect(parseRecentlyViewed(range(1, 15).join(','))).toEqual(range(1, RECENTLY_VIEWED_MAX))
  })

  it.each([
    'abc',
    '1,,2',
    '1,abc',
    ',',
    '1,',
    '0',
    '-1',
    '1.5',
    ' 1',
    '1e3',
    '99999999999999999999'
  ])('rejects the malformed value %j', (value) => {
    expect(parseRecentlyViewed(value)).toBeNull()
  })

  it.each([null, undefined, 42, [], [1, 2], { id: 1 }])('rejects the non-string value %j', (value) => {
    expect(parseRecentlyViewed(value)).toBeNull()
  })
})

describe('recently viewed cookie', () => {
  it('round-trips through encode and decode', () => {
    expect(decodeRecentlyViewedCookie(encodeRecentlyViewedCookie([8, 3, 1]))).toEqual([8, 3, 1])
    expect(decodeRecentlyViewedCookie(encodeRecentlyViewedCookie([]))).toEqual([])
    expect(decodeRecentlyViewedCookie(encodeRecentlyViewedCookie(null))).toEqual([])
  })

  it('serializes as a compact comma-separated list', () => {
    expect(serializeRecentlyViewed([8, 3, 1])).toBe('8,3,1')
  })

  it('returns null for corrupted cookies instead of throwing', () => {
    expect(decodeRecentlyViewedCookie('%E0%A4%A')).toBeNull()
    expect(decodeRecentlyViewedCookie('%5B1%2C2%5D')).toBeNull() // JSON "[1,2]"
    expect(decodeRecentlyViewedCookie('abc')).toBeNull()
  })
})
