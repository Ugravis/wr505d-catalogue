<script setup lang="ts">
import { GitCompareArrows, Heart, House, ShoppingCart, User } from '@lucide/vue'
import CountBadge from '@/components/CountBadge.vue'
import { serializeCompareIds } from '#shared/compare'

const route = useRoute()
const cart = useCartStore()
const compare = useCompareStore()
const favorites = useFavoritesStore()
const auth = useAuthStore()

const isAuthenticated = computed(() => auth.status === 'authenticated')

function pluralize(count: number, noun: string): string {
  return count > 0 ? `, ${count} ${noun}${count > 1 ? 's' : ''}` : ''
}

/** `details` completes the visible label for screen readers. */
const tabs = computed(() => [
  { label: 'Produits', path: '/produits', to: '/produits', icon: House, count: 0, details: '' },
  { label: 'Favoris', path: '/favoris', to: '/favoris', icon: Heart, count: favorites.count, details: pluralize(favorites.count, 'produit') },
  {
    label: 'Comparer',
    path: '/comparer',
    to: compare.count > 0 ? { path: '/comparer', query: { ids: serializeCompareIds(compare.ids) } } : '/comparer',
    icon: GitCompareArrows,
    count: compare.count,
    details: pluralize(compare.count, 'produit')
  },
  { label: 'Panier', path: '/panier', to: '/panier', icon: ShoppingCart, count: cart.itemCount, details: pluralize(cart.itemCount, 'article') },
  isAuthenticated.value
    ? { label: 'Compte', path: '/compte', to: '/compte', icon: User, count: 0, details: '' }
    : { label: 'Connexion', path: '/connexion', to: '/connexion', icon: User, count: 0, details: '' }
])
</script>

<template>
  <nav
    aria-label="Navigation principale"
    class="fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] bg-background px-1 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
  >
    <ul class="flex">
      <li v-for="tab in tabs" :key="tab.path" class="min-w-0 flex-1">
        <NuxtLink
          :to="tab.to"
          class="group flex flex-col items-center gap-0.5 rounded-2xl text-[min(0.8125rem,3.4vw)] font-semibold aria-[current=page]:font-extrabold"
          :aria-current="route.path === tab.path ? 'page' : undefined"
        >
          <span class="relative grid h-8 w-14 place-items-center rounded-full group-aria-[current=page]:bg-secondary group-aria-[current=page]:text-secondary-foreground">
            <component :is="tab.icon" class="size-5.5" aria-hidden="true" />
            <CountBadge v-if="tab.count > 0" :count="tab.count" aria-hidden="true" class="absolute -top-0.5 right-1 h-5 min-w-5 px-1 text-xs font-extrabold" />
          </span>
          <span>{{ tab.label }}<span v-if="tab.details" class="sr-only">{{ tab.details }}</span></span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
