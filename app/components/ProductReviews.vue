<script setup lang="ts">
import { Star } from '@lucide/vue'
import ReviewHistogram from '@/components/ReviewHistogram.vue'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useReviewFilters } from '@/composables/useReviewFilters'
import { getToneClassByIndex } from '@/utils/categoryTone'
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
  <section aria-labelledby="reviews-title" class="flex flex-col gap-4 md:gap-5">
    <h2 id="reviews-title" class="text-3xl md:text-[2.75rem] md:leading-tight">Avis clients</h2>

    <p v-if="reviews.length === 0" class="text-muted-foreground">Aucun avis pour ce produit pour le moment.</p>

    <div v-else class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div class="light-surface flex flex-col gap-3 rounded-[1.75rem] bg-petal p-5 md:rounded-[2rem] md:p-6.5">
        <div>
          <p class="font-heading text-5xl font-extrabold tracking-[-0.03em] md:text-[3.5rem] md:leading-none">{{ average }} / 5</p>
          <p class="mt-1">Note moyenne sur {{ reviews.length }} avis</p>
        </div>
        <ReviewHistogram :distribution="distribution" :selected="ratings" @toggle="toggleRating" />
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex min-h-11 flex-wrap items-center gap-3">
            <p ref="status" tabindex="-1" role="status">
              {{ visibleReviews.length }} avis affiché{{ visibleReviews.length > 1 ? 's' : '' }} sur {{ reviews.length }}<template v-if="ratings.length > 0"> (notes : {{ ratings.join(', ') }})</template>
            </p>
            <Button v-if="ratings.length > 0" type="button" variant="outline" size="sm" @click="reset">Réinitialiser</Button>
          </div>

          <div class="flex items-center gap-2.5 max-md:w-full">
            <label for="review-sort" class="shrink-0 text-[0.9375rem] font-semibold">Trier les avis par</label>
            <Select :model-value="sort" @update:model-value="value => setSort(parseReviewSort(value))">
              <SelectTrigger id="review-sort" class="min-w-0 max-md:flex-1 md:w-52">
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

        <p v-if="visibleReviews.length === 0" class="rounded-[1.75rem] bg-muted p-6 text-center">
          Aucun avis ne correspond aux notes sélectionnées.
        </p>
        <ul v-else class="grid gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
          <li
            v-for="(review, index) in visibleReviews"
            :key="`${review.date}-${review.reviewerName}-${index}`"
            class="flex flex-col gap-2.5 rounded-[1.75rem] p-5 md:rounded-[2rem] md:p-6"
            :class="getToneClassByIndex(index + 1)"
          >
            <span class="flex gap-0.5" role="img" :aria-label="`${review.rating} / 5`">
              <Star v-for="n in review.rating" :key="n" class="size-5 fill-current" aria-hidden="true" />
            </span>
            <p lang="en" class="font-heading text-xl leading-tight font-extrabold tracking-[-0.02em] wrap-break-word md:text-2xl">{{ review.comment }}</p>
            <div class="mt-auto text-[0.9375rem]">
              <span class="block font-bold">{{ review.reviewerName }}</span>
              <time :datetime="review.date">{{ formatReviewDate(review.date) }}</time>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
