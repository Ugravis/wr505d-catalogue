<script setup lang="ts">
import FlowerShape from '@/components/FlowerShape.vue'

const props = defineProps<{
  images: string[]
  alt: string
  /** Background of the panel, matching the category of the product. */
  toneClass: string
}>()

const selectedIndex = ref(0)
const selectedImage = computed(() => props.images[selectedIndex.value] ?? props.images[0])
</script>

<template>
  <div class="relative flex flex-col items-center gap-3 overflow-hidden px-4 pt-6 pb-4 md:justify-center md:p-8" :class="toneClass">
    <FlowerShape petals="fill-white" class="absolute -top-15 -left-[17%] w-[134%] max-w-none md:-top-22 md:-left-[10%] md:w-[122%]" />
    <img
      v-if="selectedImage"
      :src="selectedImage"
      :alt="alt"
      width="540"
      height="540"
      class="relative aspect-square w-full max-w-75 object-contain md:max-w-135"
    >

    <ul v-if="images.length > 1" class="relative flex flex-wrap justify-center gap-2.5" aria-label="Images du produit">
      <li v-for="(image, index) in images" :key="image">
        <button
          type="button"
          class="size-15 cursor-pointer rounded-[1.125rem] border-[2.5px] border-transparent bg-white p-1.5 aria-pressed:border-foreground aria-pressed:bg-butter md:size-22 md:rounded-3xl md:p-2"
          :aria-label="`Afficher l'image ${index + 1}`"
          :aria-pressed="index === selectedIndex"
          @click="selectedIndex = index"
        >
          <img :src="image" alt="" loading="lazy" class="size-full object-contain">
        </button>
      </li>
    </ul>
  </div>
</template>
