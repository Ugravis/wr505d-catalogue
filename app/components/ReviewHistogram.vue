<script setup lang="ts">
import { REVIEW_RATINGS, type RatingDistribution, type ReviewRating } from '@/utils/reviews'

const props = defineProps<{
  distribution: RatingDistribution
  selected: ReviewRating[]
}>()

const emit = defineEmits<{
  toggle: [rating: ReviewRating]
}>()

// Units of the viewBox, not pixels: the SVG scales with its container.
const WIDTH = 340
const ROW_HEIGHT = 44
const BAR_X = 36
const BAR_WIDTH = 210
const BAR_HEIGHT = 14
const HEIGHT = ROW_HEIGHT * REVIEW_RATINGS.length

const titleId = useId()
const descId = useId()

const bars = computed(() => REVIEW_RATINGS.map((rating, index) => {
  const { count, percent } = props.distribution[rating]
  const isSelected = props.selected.includes(rating)
  return {
    rating,
    count,
    percent,
    isSelected,
    isDimmed: props.selected.length > 0 && !isSelected,
    centerY: index * ROW_HEIGHT + ROW_HEIGHT / 2,
    width: BAR_WIDTH * percent / 100,
    description: `${rating} étoile${rating > 1 ? 's' : ''} : ${count} avis, ${percent} %`
  }
}))
</script>

<template>
  <div class="relative w-full max-w-lg">
    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      class="block h-auto w-full"
      role="img"
      :aria-labelledby="titleId"
      :aria-describedby="descId"
    >
      <title :id="titleId">Répartition des notes</title>
      <desc :id="descId">{{ bars.map(bar => bar.description).join(' ; ') }}</desc>
      <g v-for="bar in bars" :key="bar.rating">
        <text x="4" :y="bar.centerY" dominant-baseline="central" font-size="14" font-weight="600" class="fill-foreground">{{ bar.rating }}★</text>
        <rect :x="BAR_X" :y="bar.centerY - BAR_HEIGHT / 2" :width="BAR_WIDTH" :height="BAR_HEIGHT" rx="7" class="fill-background" />
        <rect
          :x="BAR_X"
          :y="bar.centerY - BAR_HEIGHT / 2"
          :width="bar.width"
          :height="BAR_HEIGHT"
          rx="7"
          class="fill-primary"
          :opacity="bar.isDimmed ? 0.4 : 1"
        />
        <text :x="BAR_X + BAR_WIDTH + 12" :y="bar.centerY" dominant-baseline="central" font-size="14" font-weight="600" class="fill-foreground">
          {{ bar.count }} ({{ bar.percent }} %)
        </text>
      </g>
    </svg>

    <!-- Real buttons laid over the rows: native focus, keyboard and pressed state. -->
    <div class="absolute inset-0 grid grid-rows-5" role="group" aria-label="Filtrer les avis par note">
      <button
        v-for="bar in bars"
        :key="bar.rating"
        type="button"
        class="cursor-pointer rounded-xl border-2 border-transparent outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-foreground aria-pressed:border-primary"
        :aria-pressed="bar.isSelected"
        :aria-label="bar.description"
        @click="emit('toggle', bar.rating)"
      />
    </div>
  </div>
</template>
