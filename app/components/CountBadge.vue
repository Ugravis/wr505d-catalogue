<script setup lang="ts">
const props = defineProps<{ count: number }>()

/** The first render is not a change: nothing moves when the page loads. */
const hasChanged = ref(false)
watch(() => props.count, () => {
  hasChanged.value = true
})
</script>

<template>
  <!-- The key restarts the animation at each change. -->
  <span :key="count" class="grid place-items-center rounded-full bg-sun text-[#35113b]" :class="{ 'animate-pop': hasChanged }">{{ count }}</span>
</template>
