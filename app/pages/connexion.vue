<script setup lang="ts">
import CheckoutStepHeader from '@/components/checkout/CheckoutStepHeader.vue'
import FlowerShape from '@/components/FlowerShape.vue'
import { isCheckoutPath } from '@/utils/routes'

useSeoMeta({
  title: 'Connexion',
  description: 'Connectez-vous à votre compte.',
  robots: 'noindex'
})

const route = useRoute()
const redirectPath = computed(() => typeof route.query.redirect === 'string' ? route.query.redirect : '/compte')
/** Guests sent here by the checkout funnel are on its login step. */
const isCheckoutStep = computed(() => isCheckoutPath(redirectPath.value))

const isFullPageLoad = Boolean(useNuxtApp().isHydrating)

// Replaced, so that going back from the next page never shows the login form again.
async function redirectAfterLogin() {
  await navigateTo(redirectPath.value, { replace: true })
}
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-2">
    <CheckoutStepHeader v-if="isCheckoutStep" step="connexion" :focus-on-mount="!isFullPageLoad" />
    <h1 v-else class="text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)]">Connexion</h1>

    <div class="mt-5 grid gap-10 md:mt-8 md:grid-cols-2 lg:gap-14">
      <LoginForm class="w-full max-md:max-w-lg md:py-6" @success="redirectAfterLogin" />
      <div class="light-surface relative min-h-105 overflow-hidden rounded-[2.75rem] bg-petal max-md:hidden" aria-hidden="true">
        <FlowerShape petals="fill-white" class="absolute top-1/2 left-1/2 size-[120%] -translate-1/2" />
      </div>
    </div>
  </div>
</template>
