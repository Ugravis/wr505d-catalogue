<script setup lang="ts">
import AccessibilitySettings from '@/components/AccessibilitySettings.vue'
import AppLogo from '@/components/AppLogo.vue'

const year = new Date().getFullYear()
</script>

<template>
  <!-- The bottom padding on mobile leaves room for the bar fixed at the bottom of the screen. -->
  <footer class="light-surface mt-12 bg-petal max-md:pb-24 md:mt-18">
    <div class="mx-auto flex max-w-[85rem] flex-col gap-5 px-4 py-9 md:flex-row md:items-center md:justify-between md:px-10">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
        <AppLogo petals="fill-white stroke-foreground" />
        <p class="text-sm">&copy; {{ year }} ChampaShop</p>
      </div>

      <div class="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        <nav class="flex flex-wrap gap-x-6 gap-y-2" aria-label="Liens du pied de page">
          <NuxtLink to="/produits" class="underline underline-offset-4 hover:no-underline">Produits</NuxtLink>
          <NuxtLink to="/favoris" class="underline underline-offset-4 hover:no-underline">Favoris</NuxtLink>
          <NuxtLink to="/panier" class="underline underline-offset-4 hover:no-underline">Panier</NuxtLink>
          <NuxtLink to="/compte" class="underline underline-offset-4 hover:no-underline">Mon compte</NuxtLink>
        </nav>
        <!-- Also here: product pages have no header on mobile. -->
        <AccessibilitySettings>
          <button type="button" class="cursor-pointer underline underline-offset-4 hover:no-underline">Accessibilité</button>
        </AccessibilitySettings>
      </div>
    </div>
  </footer>
</template>
