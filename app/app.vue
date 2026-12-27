<script setup lang="ts">
import { MAIN_CONTENT_ID, focusMainContent } from '@/utils/focus'

const { theme } = useColorMode()

useHead({
  htmlAttrs: {
    lang: 'fr',
    class: computed(() => theme.value === 'dark' ? 'dark' : '')
  }
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      :href="`#${MAIN_CONTENT_ID}`"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2"
      @click.prevent="focusMainContent()"
    >
      Aller au contenu
    </a>
    <NuxtRouteAnnouncer />
    <AppAnnouncementBar />
    <AppHeader />
    <CartNotice />
    <main :id="MAIN_CONTENT_ID" tabindex="-1" class="flex-1">
      <NuxtPage />
    </main>
    <AppFooter />
    <CompareBar />
  </div>
</template>
