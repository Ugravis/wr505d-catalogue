<script setup lang="ts">
import CheckoutStepHeader from '@/components/checkout/CheckoutStepHeader.vue'

useSeoMeta({
  title: 'Connexion',
  description: 'Connectez-vous à votre compte.'
})

const route = useRoute()
const redirectPath = computed(() => typeof route.query.redirect === 'string' ? route.query.redirect : '/compte')
/** Guests sent here by the checkout funnel are on its login step. */
const isCheckoutStep = computed(() => /^\/commande(?:\?|$)/.test(redirectPath.value))

const isFullPageLoad = Boolean(useNuxtApp().isHydrating)

// Replaced, so that going back from the next page never shows the login form again.
async function redirectAfterLogin() {
  await navigateTo(redirectPath.value, { replace: true })
}
</script>

<template>
  <div class="mx-auto flex flex-col gap-6 px-4" :class="isCheckoutStep ? 'max-w-4xl py-8' : 'max-w-sm py-16'">
    <CheckoutStepHeader v-if="isCheckoutStep" step="connexion" :focus-on-mount="!isFullPageLoad" />
    <h1 v-else class="text-2xl font-bold">Connexion</h1>
    <LoginForm class="w-full max-w-sm" @success="redirectAfterLogin" />
  </div>
</template>
