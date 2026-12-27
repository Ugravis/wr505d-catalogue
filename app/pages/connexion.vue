<script setup lang="ts">
useSeoMeta({
  title: 'Connexion',
  description: 'Connectez-vous à votre compte.'
})

const route = useRoute()

async function redirectAfterLogin() {
  await navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/compte')
}
</script>

<template>
  <div class="mx-auto flex max-w-sm flex-col gap-6 px-4 py-16">
    <LoginForm @success="redirectAfterLogin" />
  </div>
</template>
