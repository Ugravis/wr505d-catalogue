<script setup lang="ts">
import { getCheckoutPageTitle, getCheckoutStepLabel, type CheckoutStep } from '#shared/checkout'
import CheckoutProgress from '@/components/checkout/CheckoutProgress.vue'

const props = defineProps<{
  step: CheckoutStep
  /** False on a full page load, where the focus must stay at the top of the document. */
  focusOnMount: boolean
}>()

useSeoMeta({ title: () => getCheckoutPageTitle(props.step) })

const heading = useTemplateRef<HTMLHeadingElement>('heading')

onMounted(() => {
  if (props.focusOnMount) heading.value?.focus()
})
watch(() => props.step, () => heading.value?.focus(), { flush: 'post' })
</script>

<template>
  <div class="flex flex-col gap-5 md:gap-9">
    <CheckoutProgress :current="step" />
    <h1 ref="heading" tabindex="-1" class="w-fit text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)]">{{ getCheckoutStepLabel(step) }}</h1>
  </div>
</template>
