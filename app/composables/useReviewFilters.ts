import type { ComputedRef, Ref } from 'vue'
import type { Review } from '#types/dummyjson'
import {
  DEFAULT_REVIEW_SORT,
  REVIEW_RATINGS_PARAM,
  REVIEW_SORT_PARAM,
  filterReviews,
  parseReviewRatings,
  parseReviewSort,
  sortReviews,
  type ReviewRating,
  type ReviewSort
} from '@/utils/reviews'

interface ReviewFilters {
  sort: ComputedRef<ReviewSort>
  ratings: ComputedRef<ReviewRating[]>
  visibleReviews: ComputedRef<Review[]>
  setSort: (sort: ReviewSort) => void
  toggleRating: (rating: ReviewRating) => void
  resetRatings: () => void
}

/**
 * Sort and filter state for already loaded reviews. The URL is the source of
 * truth and everything is derived locally, so a change never hits the network.
 */
export function useReviewFilters(reviews: Ref<Review[]>): ReviewFilters {
  const route = useRoute()
  const router = useRouter()

  const sort = computed(() => parseReviewSort(route.query[REVIEW_SORT_PARAM]))
  const ratings = computed(() => parseReviewRatings(route.query[REVIEW_RATINGS_PARAM]))
  const visibleReviews = computed(() => sortReviews(filterReviews(reviews.value, ratings.value), sort.value))

  // Same path: Nuxt keeps the scroll position and the page instance.
  function updateQuery(param: string, value: string | undefined) {
    router.replace({ query: { ...route.query, [param]: value }, hash: route.hash })
  }

  function setRatings(next: ReviewRating[]) {
    updateQuery(REVIEW_RATINGS_PARAM, next.length > 0 ? [...next].sort((a, b) => a - b).join(',') : undefined)
  }

  return {
    sort,
    ratings,
    visibleReviews,
    setSort: next => updateQuery(REVIEW_SORT_PARAM, next === DEFAULT_REVIEW_SORT ? undefined : next),
    toggleRating: rating => setRatings(ratings.value.includes(rating)
      ? ratings.value.filter(item => item !== rating)
      : [...ratings.value, rating]),
    resetRatings: () => setRatings([])
  }
}
