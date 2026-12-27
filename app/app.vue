<script setup lang="ts">
import { MAIN_CONTENT_ID, focusMainContent } from '@/utils/focus'

const { hasHeader, hasTabBar } = useMobileChrome()

useDocumentPreferences()

// Defaults for the shared links, overridden by the pages.
useSeoMeta({
  ogSiteName: 'ChampaShop',
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogImage: useSiteUrl()('/og.png'),
  twitterCard: 'summary_large_image'
})
usePageFade(useTemplateRef<HTMLElement>('main'))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      :href="`#${MAIN_CONTENT_ID}`"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-background focus:px-4 focus:py-2"
      @click.prevent="focusMainContent()"
    >
      Aller au contenu
    </a>
    <NuxtRouteAnnouncer />
    <AppAnnouncementBar :class="{ 'max-md:hidden': !hasHeader }" />
    <AppHeader :class="{ 'max-md:hidden': !hasHeader }" />
    <CartNotice />
    <main ref="main" :id="MAIN_CONTENT_ID" tabindex="-1" class="flex-1">
      <NuxtPage />
    </main>
    <AppFooter />
    <CompareBar />
    <AppTabBar v-if="hasTabBar" />
  </div>
</template>
