<script setup lang="ts">
import { Accessibility, Heart, Moon, Sun, User } from '@lucide/vue'
import AccessibilitySettings from '@/components/AccessibilitySettings.vue'
import AppCartSheet from '@/components/AppCartSheet.vue'
import AppLogo from '@/components/AppLogo.vue'
import CountBadge from '@/components/CountBadge.vue'
import { Button } from '@/components/ui/button'

const auth = useAuthStore()
const favorites = useFavoritesStore()
const preferences = usePreferencesStore()
</script>

<template>
  <header>
    <div class="mx-auto flex max-w-[85rem] flex-wrap items-center justify-between gap-x-4 px-4 py-2 md:px-10 md:py-4">
      <AppLogo />

      <!-- On mobile, the favorites, the account and the cart are in the tab bar. -->
      <div class="ml-auto flex flex-wrap items-center justify-end md:gap-2">
        <AccessibilitySettings>
          <Button type="button" variant="ghost" size="icon" aria-label="Accessibilité">
            <Accessibility class="size-5.5" />
          </Button>
        </AccessibilitySettings>

        <Button variant="ghost" size="icon" aria-label="Changer de thème" @click="preferences.toggleTheme">
          <Sun v-if="preferences.isDark" class="size-5.5" />
          <Moon v-else class="size-5.5" />
        </Button>

        <Button as-child variant="ghost" size="icon" class="relative max-md:hidden">
          <NuxtLink to="/favoris">
            <Heart class="size-5.5" aria-hidden="true" />
            <span class="sr-only">Favoris</span>
            <CountBadge v-if="favorites.count > 0" :count="favorites.count" class="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 text-xs font-extrabold" />
          </NuxtLink>
        </Button>

        <Button as-child variant="ghost" class="max-md:hidden">
          <NuxtLink v-if="auth.status === 'authenticated'" to="/compte">
            <User class="size-5" aria-hidden="true" />
            Mon compte
          </NuxtLink>
          <NuxtLink v-else to="/connexion">Se connecter</NuxtLink>
        </Button>

        <AppCartSheet />
      </div>
    </div>
  </header>
</template>
