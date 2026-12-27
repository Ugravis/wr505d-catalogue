<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  /** Heading level matching the outline of the page. */
  as?: "h1" | "h2" | "h3"
}>()
</script>

<template>
  <component
    :is="props.as ?? 'h3'"
    data-slot="card-title"
    :class="cn('leading-none font-semibold', props.class)"
  >
    <slot />
  </component>
</template>
