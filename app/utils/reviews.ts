import type { Review } from '#types/dummyjson'

export const REVIEW_RATINGS = [5, 4, 3, 2, 1] as const
export type ReviewRating = (typeof REVIEW_RATINGS)[number]
export type RatingDistribution = Record<ReviewRating, { count: number, percent: number }>

export type ReviewSort = 'date_desc' | 'date_asc' | 'note_desc' | 'note_asc'
export const DEFAULT_REVIEW_SORT: ReviewSort = 'date_desc'
export const REVIEW_SORT_OPTIONS: { value: ReviewSort, label: string }[] = [
  { value: 'date_desc', label: 'Plus récents' },
  { value: 'date_asc', label: 'Plus anciens' },
  { value: 'note_desc', label: 'Meilleure note' },
  { value: 'note_asc', label: 'Moins bonne note' }
]

export const REVIEW_SORT_PARAM = 'avis_tri'
export const REVIEW_RATINGS_PARAM = 'avis_notes'

function isReviewRating(value: number): value is ReviewRating {
  return REVIEW_RATINGS.some(rating => rating === value)
}

/**
 * Counts reviews per rating, with integer percentages that always add up to 100.
 *
 * Rounding each share independently can give 99 or 101, so this uses the
 * largest remainder method: every share is rounded down, then the missing
 * points go one by one to the ratings that lost the most (ties: best rating
 * first). Remainders are compared as integers to avoid floating point drift.
 * Without any review, every percentage is 0.
 */
export function computeRatingDistribution(reviews: Review[]): RatingDistribution {
  const distribution: RatingDistribution = {
    1: { count: 0, percent: 0 },
    2: { count: 0, percent: 0 },
    3: { count: 0, percent: 0 },
    4: { count: 0, percent: 0 },
    5: { count: 0, percent: 0 }
  }

  let total = 0
  for (const { rating } of reviews) {
    if (!isReviewRating(rating)) continue
    distribution[rating].count++
    total++
  }
  if (total === 0) return distribution

  let missingPoints = 100
  for (const rating of REVIEW_RATINGS) {
    const entry = distribution[rating]
    entry.percent = Math.floor(entry.count * 100 / total)
    missingPoints -= entry.percent
  }

  const remainder = (rating: ReviewRating) => distribution[rating].count * 100 % total
  const byRemainder = [...REVIEW_RATINGS].sort((a, b) => remainder(b) - remainder(a))
  for (const rating of byRemainder.slice(0, missingPoints)) distribution[rating].percent++

  return distribution
}

export function computeAverageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
}

const byMostRecent = (a: Review, b: Review) => Date.parse(b.date) - Date.parse(a.date)

const REVIEW_COMPARATORS: Record<ReviewSort, (a: Review, b: Review) => number> = {
  date_desc: byMostRecent,
  date_asc: (a, b) => byMostRecent(b, a),
  note_desc: (a, b) => b.rating - a.rating || byMostRecent(a, b),
  note_asc: (a, b) => a.rating - b.rating || byMostRecent(a, b)
}

/** Returns a sorted copy; with equal ratings, the most recent review comes first. */
export function sortReviews(reviews: Review[], sort: ReviewSort): Review[] {
  return [...reviews].sort(REVIEW_COMPARATORS[sort])
}

/** Keeps the reviews matching any of the ratings; no rating means no filter. */
export function filterReviews(reviews: Review[], ratings: number[]): Review[] {
  return ratings.length === 0 ? [...reviews] : reviews.filter(review => ratings.includes(review.rating))
}

export function parseReviewSort(value: unknown): ReviewSort {
  return REVIEW_SORT_OPTIONS.find(option => option.value === value)?.value ?? DEFAULT_REVIEW_SORT
}

/** Parses `4,5` from the URL: unknown ratings and duplicates are ignored. */
export function parseReviewRatings(value: unknown): ReviewRating[] {
  if (typeof value !== 'string') return []
  const requested = value.split(',').map(part => part.trim())
  return REVIEW_RATINGS.filter(rating => requested.includes(String(rating))).reverse()
}

/** Drops the review params, which only make sense on the product they were set on. */
export function omitReviewParams<T extends Record<string, unknown>>(query: T): Omit<T, typeof REVIEW_SORT_PARAM | typeof REVIEW_RATINGS_PARAM> {
  const { [REVIEW_SORT_PARAM]: _sort, [REVIEW_RATINGS_PARAM]: _ratings, ...rest } = query
  return rest
}

// Fixed time zone: the server and the browser must render the same day (hydration).
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Paris'
})

export function formatReviewDate(date: string): string {
  return dateFormatter.format(new Date(date))
}
