<script setup lang="ts">
import { Star } from '@lucide/vue'
import ReviewHistogram from '@/components/ReviewHistogram.vue'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useReviewFilters } from '@/composables/useReviewFilters'
import { REVIEW_SORT_OPTIONS, computeAverageRating, computeRatingDistribution, formatReviewDate, parseReviewSort } from '@/utils/reviews'
import type { Review } from '#types/dummyjson'

const props = defineProps<{
  reviews: Review[]
}>()

const averageFormatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const average = computed(() => averageFormatter.format(computeAverageRating(props.reviews)))
const distribution = computed(() => computeRatingDistribution(props.reviews))
const { sort, ratings, visibleReviews, setSort, toggleRating, resetRatings } = useReviewFilters(toRef(props, 'reviews'))

const status = useTemplateRef<HTMLParagraphElement>('status')

function reset() {
  resetRatings()
  // The button disappears once the filter is cleared: keep keyboard users in the section.
  status.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section aria-labelledby="reviews-title" class="flex flex-col gap-6">
    <h2 id="reviews-title" class="text-xl font-semibold">Avis clients</h2>

    <p v-if="reviews.length === 0" class="text-muted-foreground">Aucun avis pour ce produit pour le moment.</p>

    <template v-else>
      <div class="grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-12">
        <div class="flex flex-col gap-1">
          <p class="flex items-center gap-2 text-3xl font-bold">
            <Star class="size-7 fill-yellow-400 text-yellow-400" aria-hidden="true" />
            {{ average }} / 5
          </p>
          <p class="text-sm text-muted-foreground">Note moyenne sur {{ reviews.length }} avis</p>
        </div>
        <ReviewHistogram :distribution="distribution" :selected="ratings" @toggle="toggleRating" />
      </div>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex min-h-8 flex-wrap items-center gap-3">
          <p ref="status" tabindex="-1" role="status" class="text-sm text-muted-foreground">
            {{ visibleReviews.length }} avis affiché{{ visibleReviews.length > 1 ? 's' : '' }} sur {{ reviews.length }}<template v-if="ratings.length > 0"> (notes : {{ ratings.join(', ') }})</template>
          </p>
          <Button v-if="ratings.length > 0" type="button" variant="outline" size="sm" @click="reset">Réinitialiser</Button>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="review-sort" class="text-xs text-muted-foreground">Trier les avis par</label>
          <Select :model-value="sort" @update:model-value="value => setSort(parseReviewSort(value))">
            <SelectTrigger id="review-sort" class="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in REVIEW_SORT_OPTIONS" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p v-if="visibleReviews.length === 0" class="rounded-lg border p-6 text-center text-muted-foreground">
        Aucun avis ne correspond aux notes sélectionnées.
      </p>
      <ul v-else class="flex flex-col divide-y rounded-lg border">
        <li v-for="(review, index) in visibleReviews" :key="`${review.date}-${review.reviewerName}-${index}`" class="flex flex-col gap-1 p-4">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span class="flex items-center gap-1 font-medium">
              <Star class="size-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
              {{ review.rating }} / 5
            </span>
            <span class="font-medium">{{ review.reviewerName }}</span>
            <time :datetime="review.date" class="text-muted-foreground">{{ formatReviewDate(review.date) }}</time>
          </div>
          <p>{{ review.comment }}</p>
        </li>
      </ul>
    </template>
  </section>
</template>
