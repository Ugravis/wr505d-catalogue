<script setup lang="ts">
import FlowerShape from '@/components/FlowerShape.vue'
import { Button } from '@/components/ui/button'

definePageMeta({ middleware: 'auth' })

useSeoMeta({
  title: 'Mon compte',
  description: 'Gérez votre compte.',
  robots: 'noindex'
})

const auth = useAuthStore()
const checkout = useCheckoutStore()
const { dismiss } = useCartNotice()

async function logout() {
  await auth.logout()
  checkout.reset()
  dismiss()
  await navigateTo('/')
}
</script>

<template>
  <div class="mx-auto w-full max-w-[85rem] px-4 md:px-10 pt-1">
    <section
      v-if="auth.user"
      class="light-surface relative flex flex-col items-center gap-6 overflow-hidden rounded-[1.875rem] bg-petal px-5 py-9 text-center md:flex-row md:gap-10 md:rounded-[2.75rem] md:p-12 md:text-left"
    >
      <div class="relative grid size-44 shrink-0 place-items-center md:size-64">
        <FlowerShape petals="fill-white" class="absolute inset-0 size-full" />
        <img :src="auth.user.image" :alt="auth.user.username" width="112" height="112" class="relative size-20 rounded-full bg-sun md:size-28">
      </div>
      <div class="flex min-w-0 max-w-full flex-col gap-5 max-md:items-center">
        <div>
          <h1 class="text-[2.375rem] leading-[0.95] md:text-[clamp(3rem,5.4vw,4.75rem)] wrap-break-word">{{ auth.user.firstName }} {{ auth.user.lastName }}</h1>
          <p class="mt-3 wrap-anywhere md:text-lg">{{ auth.user.email }}</p>
        </div>
        <Button variant="outline" class="w-fit" @click="logout">Se déconnecter</Button>
      </div>
    </section>
  </div>
</template>
