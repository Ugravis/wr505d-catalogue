<script setup lang="ts">
import { Minus, Plus, RotateCw, ShoppingCart, Trash2 } from '@lucide/vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCartItems } from '@/composables/useCartItems'
import { useCartSummary } from '@/composables/useCartSummary'
import { formatPrice, formatPriceCents } from '@/utils/formatPrice'

const props = withDefaults(defineProps<{
  /** 'page' places the clear-cart button and the summary side by side on desktop; 'panel' always stacks them (used in the narrow cart sheet). */
  layout?: 'page' | 'panel'
}>(), { layout: 'page' })

const cart = useCartStore()
const { lines, pending, refresh } = useCartItems()

const promoCode = toRef(cart, 'promoCode')
const promoInput = ref(promoCode.value)
const promoFieldId = useId()
const summary = useCartSummary(lines, promoCode)

function lineDiscounts(productId: number) {
  return summary.value.lineDiscounts.filter(discount => discount.productId === productId)
}

function applyPromoCode() {
  cart.applyPromoCode(promoInput.value)
}

const errors = reactive(new Map<number, string>())
// The cart sheet and the cart page can be displayed at the same time.
const errorIdPrefix = useId()
const status = ref('')
const root = useTemplateRef<HTMLDivElement>('root')

/** The focused control is about to disappear: keep keyboard users in the cart. */
async function focusCart() {
  await nextTick()
  root.value?.focus()
}

function clearError(productId: number) {
  errors.delete(productId)
}

function updateQuantity(productId: number, quantity: number, stock: number) {
  const result = cart.setQuantity(productId, quantity, stock)
  if (result.success) {
    clearError(productId)
  } else {
    errors.set(productId, result.message)
  }
}

/** An empty field is a value being typed, not a request to remove the line. */
function typeQuantity(productId: number, value: string | number, stock: number) {
  if (value === '') return
  updateQuantity(productId, Number(value), stock)
}

async function remove(productId: number, title = 'Article') {
  cart.removeItem(productId)
  clearError(productId)
  status.value = `${title} : retiré du panier.`
  await focusCart()
}

/** By default the focus goes back to the "clear" button, gone once the cart is empty. */
function restoreFocusAfterDialog(event: Event) {
  if (cart.itemCount > 0) return
  event.preventDefault()
  status.value = 'Panier vidé.'
  focusCart()
}
</script>

<template>
  <div ref="root" role="group" tabindex="-1" aria-label="Contenu du panier">
    <p role="status" class="sr-only">{{ status }}</p>

    <p v-if="pending && lines.length < cart.items.length" class="text-muted-foreground">Chargement du panier...</p>

    <div v-else-if="lines.length === 0" class="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
      <ShoppingCart class="size-10" />
      <p class="text-lg font-medium">Votre panier est vide</p>
      <Button as-child variant="outline">
        <NuxtLink to="/produits">Voir les produits</NuxtLink>
      </Button>
    </div>

    <template v-else>
      <ul class="flex flex-col gap-4">
        <li v-for="line in lines" :key="line.productId" class="flex flex-col gap-2 rounded-lg border p-4">
          <div
            v-if="line.status === 'ok'"
            class="flex flex-col gap-3"
            :class="props.layout === 'page' ? 'sm:flex-row sm:items-center sm:justify-between' : ''"
          >
            <div class="flex items-center gap-4">
              <img :src="line.product.thumbnail" :alt="line.product.title" class="size-16 rounded-md object-cover">
              <div>
                <NuxtLink :to="`/produits/${line.productId}`" class="font-medium hover:underline">
                  {{ line.product.title }}
                </NuxtLink>
                <p class="text-sm text-muted-foreground">{{ formatPrice(line.product.price) }} / unité</p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <div class="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="outline"
                  :disabled="line.quantity <= 1"
                  :aria-label="`Diminuer la quantité de ${line.product.title}`"
                  @click="updateQuantity(line.productId, line.quantity - 1, line.product.stock)"
                >
                  <Minus class="size-4" />
                </Button>
                <Input
                  type="number"
                  class="w-16 text-center"
                  :model-value="line.quantity"
                  min="1"
                  :max="line.product.stock"
                  :aria-label="`Quantité pour ${line.product.title}`"
                  :aria-invalid="errors.has(line.productId)"
                  :aria-describedby="errors.has(line.productId) ? `${errorIdPrefix}-${line.productId}` : undefined"
                  @update:model-value="(v) => typeQuantity(line.productId, v, line.product.stock)"
                />
                <Button
                  size="icon"
                  variant="outline"
                  :aria-label="`Augmenter la quantité de ${line.product.title}`"
                  @click="updateQuantity(line.productId, line.quantity + 1, line.product.stock)"
                >
                  <Plus class="size-4" />
                </Button>
              </div>

              <p class="w-24 text-right font-medium">{{ formatPrice(line.product.price * line.quantity) }}</p>

              <Button size="icon" variant="ghost" :aria-label="`Retirer ${line.product.title} du panier`" @click="remove(line.productId, line.product.title)">
                <Trash2 class="size-4" />
              </Button>
            </div>
          </div>

          <div v-else class="flex items-center justify-between gap-4">
            <p class="text-sm text-muted-foreground">
              {{ line.status === 'not-found' ? 'Ce produit n\'est plus disponible.' : 'Erreur de chargement de ce produit.' }}
            </p>
            <div class="flex gap-2">
              <Button v-if="line.status === 'error'" size="sm" variant="outline" @click="refresh">
                <RotateCw class="size-4" />
                Réessayer
              </Button>
              <Button size="sm" variant="ghost" @click="remove(line.productId)">Retirer</Button>
            </div>
          </div>

          <ul v-if="lineDiscounts(line.productId).length > 0" class="flex flex-col gap-0.5">
            <li v-for="discount in lineDiscounts(line.productId)" :key="discount.label" class="text-xs text-green-700 dark:text-green-400">
              {{ discount.label }} : −{{ formatPriceCents(discount.amountCents) }}
            </li>
          </ul>

          <div role="alert">
            <p v-if="errors.has(line.productId)" :id="`${errorIdPrefix}-${line.productId}`" class="text-sm text-destructive">
              {{ errors.get(line.productId) }}
            </p>
          </div>
        </li>
      </ul>

      <div
        class="mt-8 flex flex-col gap-6 border-t pt-6"
        :class="props.layout === 'page' ? 'md:flex-row md:items-start md:justify-between' : ''"
      >
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button variant="ghost">Vider le panier</Button>
          </AlertDialogTrigger>
          <AlertDialogContent @close-auto-focus="restoreFocusAfterDialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Vider le panier ?</AlertDialogTitle>
              <AlertDialogDescription>
                Tous les articles de votre panier seront retirés. Cette action est irréversible.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction @click="cart.clear">Vider le panier</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div class="flex w-full flex-col gap-4" :class="props.layout === 'page' ? 'md:max-w-sm' : ''">
          <form class="flex flex-col gap-1.5" @submit.prevent="applyPromoCode">
            <label :for="promoFieldId" class="text-sm font-medium">Code promo</label>
            <div class="flex gap-2">
              <Input :id="promoFieldId" v-model="promoInput" placeholder="TROYES10" autocomplete="off" />
              <Button type="submit" variant="outline">Appliquer</Button>
            </div>
          </form>

          <CartTotals :summary="summary" />
        </div>
      </div>
    </template>
  </div>
</template>
