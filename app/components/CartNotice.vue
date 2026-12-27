<script setup lang="ts">
import { ShoppingCart, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { focusMainContent } from '@/utils/focus'

const { message, dismiss } = useCartNotice()

function close() {
  dismiss()
  focusMainContent({ preventScroll: true })
}
</script>

<template>
  <div :class="message ? 'light-surface mb-4 bg-mint' : ''">
    <div class="mx-auto flex max-w-[85rem] items-center gap-3 px-4 md:px-10">
      <!-- Always rendered: a live region must exist before its content changes to be announced. -->
      <div role="status" class="flex-1">
        <p v-if="message" class="flex items-center gap-2 py-3 font-semibold">
          <ShoppingCart class="size-5 shrink-0" aria-hidden="true" />
          {{ message }}
        </p>
      </div>
      <Button v-if="message" size="icon" variant="ghost" aria-label="Fermer le message" @click="close">
        <X class="size-4" />
      </Button>
    </div>
  </div>
</template>
