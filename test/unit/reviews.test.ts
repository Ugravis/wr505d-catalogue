import { describe, expect, it } from 'vitest'
import type { Review } from '../../types/dummyjson'
import fixture from '../../tests/fixtures/reviews.json'
import { toPublicProduct } from '../../server/utils/reviews'
import {
  REVIEW_RATINGS,
  computeAverageRating,
  computeRatingDistribution,
  filterReviews,
  formatReviewDate,
  omitReviewParams,
  parseReviewRatings,
  parseReviewSort,
  sortReviews
} from '../../app/utils/reviews'

function review(rating: number, date = '2025-03-12T10:00:00.000Z', comment = ''): Review {
  return { rating, date, comment, reviewerName: 'Test' }
}

function withCounts(counts: Partial<Record<number, number>>): Review[] {
  return Object.entries(counts).flatMap(([rating, count]) => Array.from({ length: count ?? 0 }, () => review(Number(rating))))
}

const percents = (reviews: Review[]) => REVIEW_RATINGS.map(rating => computeRatingDistribution(reviews)[rating].percent)
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

describe('computeRatingDistribution', () => {
  it('counts reviews per rating', () => {
    const distribution = computeRatingDistribution(withCounts({ 5: 3, 1: 1 }))
    expect(distribution[5]).toEqual({ count: 3, percent: 75 })
    expect(distribution[1]).toEqual({ count: 1, percent: 25 })
    expect(distribution[3]).toEqual({ count: 0, percent: 0 })
  })

  it('gives the missing point to the best rating on equal remainders', () => {
    expect(percents(withCounts({ 5: 1, 4: 1, 3: 1 }))).toEqual([34, 33, 33, 0, 0])
  })

  it('gives missing points to the largest remainders', () => {
    // 1/7 = 14.28 %, 2/7 = 28.57 %, 4/7 = 57.14 %
    expect(percents(withCounts({ 5: 1, 4: 2, 3: 4 }))).toEqual([14, 29, 57, 0, 0])
  })

  it('always totals 100 %', () => {
    for (let a = 0; a < 8; a++) {
      for (let b = 0; b < 8; b++) {
        for (let c = 1; c < 8; c++) {
          expect(sum(percents(withCounts({ 5: a, 4: b, 3: c, 2: a, 1: 1 })))).toBe(100)
        }
      }
    }
    expect(sum(percents(fixture))).toBe(100)
  })

  it('returns zeros without reviews and ignores out-of-range ratings', () => {
    expect(percents([])).toEqual([0, 0, 0, 0, 0])
    expect(percents([review(0), review(6), review(5)])).toEqual([100, 0, 0, 0, 0])
  })
})

describe('computeAverageRating', () => {
  it('averages the ratings', () => {
    expect(computeAverageRating(withCounts({ 5: 1, 4: 1 }))).toBe(4.5)
    expect(computeAverageRating([])).toBe(0)
  })
})

describe('sortReviews', () => {
  const reviews = [
    review(4, '2025-01-01T00:00:00.000Z', 'old 4'),
    review(5, '2025-02-01T00:00:00.000Z', 'mid 5'),
    review(4, '2025-03-01T00:00:00.000Z', 'new 4')
  ]
  const order = (sort: Parameters<typeof sortReviews>[1]) => sortReviews(reviews, sort).map(item => item.comment)

  it('sorts by date', () => {
    expect(order('date_desc')).toEqual(['new 4', 'mid 5', 'old 4'])
    expect(order('date_asc')).toEqual(['old 4', 'mid 5', 'new 4'])
  })

  it('sorts by rating, most recent first on ties', () => {
    expect(order('note_desc')).toEqual(['mid 5', 'new 4', 'old 4'])
    expect(order('note_asc')).toEqual(['new 4', 'old 4', 'mid 5'])
  })

  it('does not mutate the original array', () => {
    const original = [...fixture]
    sortReviews(fixture, 'note_asc')
    expect(fixture).toEqual(original)
  })
})

describe('filterReviews', () => {
  it('keeps several ratings', () => {
    expect(filterReviews(withCounts({ 5: 2, 4: 1, 1: 3 }), [4, 5])).toHaveLength(3)
  })

  it('keeps everything without ratings, nothing without match', () => {
    expect(filterReviews(fixture, [])).toHaveLength(fixture.length)
    expect(filterReviews(withCounts({ 5: 2 }), [1])).toEqual([])
  })
})

describe('URL params', () => {
  it('parses the sort with a safe default', () => {
    expect(parseReviewSort('note_desc')).toBe('note_desc')
    expect(parseReviewSort('nope')).toBe('date_desc')
    expect(parseReviewSort(undefined)).toBe('date_desc')
  })

  it('parses ratings, ignoring invalid ones and duplicates', () => {
    expect(parseReviewRatings('5,4,4,9,abc')).toEqual([4, 5])
    expect(parseReviewRatings('')).toEqual([])
    expect(parseReviewRatings(['4'])).toEqual([])
  })

  it('drops only the review params', () => {
    expect(omitReviewParams({ q: 'mascara', avis_tri: 'note_desc', avis_notes: '4' })).toEqual({ q: 'mascara' })
  })
})

describe('formatReviewDate', () => {
  it('formats in French, in the Paris time zone', () => {
    expect(formatReviewDate('2025-03-12T10:00:00.000Z')).toBe('12 mars 2025')
    expect(formatReviewDate('2025-03-12T23:30:00.000Z')).toBe('13 mars 2025')
  })
})

describe('toPublicProduct', () => {
  it('strips the reviewers e-mails', () => {
    const product = { id: 1, reviews: fixture } as unknown as Parameters<typeof toPublicProduct>[0]
    const json = JSON.stringify(toPublicProduct(product))
    expect(fixture.length).toBeGreaterThanOrEqual(50)
    expect(json).toContain(fixture[0]!.reviewerName)
    expect(json).not.toContain('reviewerEmail')
    expect(json).not.toContain('@')
  })
})
