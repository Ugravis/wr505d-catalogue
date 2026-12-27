<script setup lang="ts">
withDefaults(defineProps<{
  /** Tailwind classes of the petals and of the heart. */
  petals?: string
  heart?: string
  /** Opens the petals one after the other when the flower appears. */
  isBlooming?: boolean
}>(), {
  petals: 'fill-petal stroke-foreground',
  heart: 'fill-sun'
})

const PETAL_ANGLES = [0, 72, 144, 216, 288]
</script>

<template>
  <svg viewBox="0 0 100 100" class="shrink-0" aria-hidden="true">
    <g :class="petals" stroke-width="1.5">
      <!-- The rotation is on the group: the animation needs its own transform. -->
      <g v-for="(angle, index) in PETAL_ANGLES" :key="angle" :transform="`rotate(${angle} 50 50)`">
        <path
          d="M50 50C32 40 29 14 45 5c15-5 25 14 5 45z"
          class="origin-[50px_50px]"
          :class="{ 'animate-bloom': isBlooming }"
          :style="isBlooming ? { animationDelay: `${index * 90}ms` } : undefined"
        />
      </g>
    </g>
    <circle cx="50" cy="50" r="8" :class="heart" />
  </svg>
</template>
