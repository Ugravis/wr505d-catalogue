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
  <div :class="message ? 'border-b bg-accent text-accent-foreground' : ''">
    <div class="mx-auto flex max-w-4xl items-center gap-3 px-4">
      <!-- Always rendered: a live region must exist before its content changes to be announced. -->
      <div role="status" class="flex-1">
        <p v-if="message" class="flex items-center gap-2 py-2 text-sm">
          <ShoppingCart class="size-4 shrink-0" aria-hidden="true" />
          {{ message }}
        </p>
      </div>
      <Button v-if="message" size="icon" variant="ghost" aria-label="Fermer le message" @click="close">
        <X class="size-4" />
      </Button>
    </div>
  </div>
</template>
