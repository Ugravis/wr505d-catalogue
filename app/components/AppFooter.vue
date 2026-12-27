<script setup lang="ts">
import AccessibilitySettings from '@/components/AccessibilitySettings.vue'
import AppLogo from '@/components/AppLogo.vue'

const year = new Date().getFullYear()
const { appVersion } = useRuntimeConfig().public

const team: { name: string, linkedin: string }[] = [
  { name: 'Ulysse Pennetier', linkedin: 'https://www.linkedin.com/in/ulysse-pennetier/' },
  { name: 'Valentin Babic', linkedin: 'https://www.linkedin.com/in/valentin-babic/' }
]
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

    <div class="mx-auto flex max-w-[85rem] flex-col gap-2 border-t border-foreground/15 px-4 py-6 text-sm md:flex-row md:flex-wrap md:justify-between md:px-10">
      <p>Dans le cadre du cours WR505D (développement front-end avancé) à l'IUT de Troyes</p>
      <p>
        Équipe :
        <template v-for="(member, index) in team" :key="member.name">
          <template v-if="index"> et </template>
          <a v-if="member.linkedin" :href="member.linkedin" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4 hover:no-underline">{{ member.name }}<span class="sr-only"> (LinkedIn, nouvel onglet)</span></a>
          <span v-else>{{ member.name }}</span>
        </template>
      </p>
      <p class="flex gap-x-4">
        <a href="https://github.com/Ugravis/wr505d-catalogue" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4 hover:no-underline">GitHub<span class="sr-only"> (nouvel onglet)</span></a>
        <span>Version {{ appVersion }}</span>
      </p>
    </div>
  </footer>
</template>
