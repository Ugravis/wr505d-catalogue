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
import EmptyState from '@/components/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCartItems } from '@/composables/useCartItems'
import { useCartSummary } from '@/composables/useCartSummary'
import { getCategoryToneClass } from '@/utils/categoryTone'
import { formatPrice, formatPriceCents } from '@/utils/formatPrice'

const props = withDefaults(defineProps<{
  /** 'page' places the lines and the summary side by side on desktop; 'panel' always stacks them (used in the narrow cart sheet). */
  layout?: 'page' | 'panel'
}>(), { layout: 'page' })

defineSlots<{
  /** Next step of the purchase, at the end of the summary. */
  action?: () => unknown
}>()

const isPage = computed(() => props.layout === 'page')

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

    <EmptyState v-else-if="lines.length === 0" title="Votre panier est vide" :icon="ShoppingCart">
      <Button as-child>
        <NuxtLink to="/produits">Voir les produits</NuxtLink>
      </Button>
    </EmptyState>

    <div v-else class="grid items-start gap-6" :class="{ 'lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12': isPage }">
      <div class="flex min-w-0 flex-col gap-3">
        <ul class="flex flex-col">
          <li v-for="line in lines" :key="line.productId" class="flex flex-col gap-2 border-b py-4 first:pt-0">
            <div v-if="line.status === 'ok'" class="relative flex gap-3.5" :class="{ 'md:items-center md:gap-5': isPage }">
              <div
                class="grid size-24 shrink-0 place-items-center rounded-3xl p-2.5"
                :class="[getCategoryToneClass(line.product.category), { 'md:size-30 md:rounded-[1.75rem]': isPage }]"
              >
                <img :src="line.product.thumbnail" :alt="line.product.title" width="100" height="100" class="size-full object-contain">
              </div>

              <div class="flex min-w-0 flex-1 flex-col gap-2" :class="{ 'md:flex-row md:flex-wrap md:items-center md:gap-x-5': isPage }">
                <div class="min-w-0 flex-1 pr-10" :class="{ 'md:min-w-40 md:pr-0': isPage }">
                  <NuxtLink :to="`/produits/${line.productId}`" class="font-semibold wrap-break-word hover:underline" :class="{ 'md:text-lg': isPage }">
                    {{ line.product.title }}
                  </NuxtLink>
                  <p class="text-[0.9375rem] text-muted-foreground">{{ formatPrice(line.product.price) }} / unité</p>
                </div>

                <div class="flex flex-wrap items-center gap-x-2 gap-y-1" :class="{ 'md:ml-auto': isPage }">
                  <div class="flex items-center rounded-full bg-muted">
                    <Button
                      size="icon"
                      variant="ghost"
                      :disabled="line.quantity <= 1"
                      :aria-label="`Diminuer la quantité de ${line.product.title}`"
                      @click="updateQuantity(line.productId, line.quantity - 1, line.product.stock)"
                    >
                      <Minus class="size-4.5" />
                    </Button>
                    <Input
                      type="number"
                      class="h-11 w-11 [appearance:textfield] rounded-xl px-0 text-center font-bold [&::-webkit-inner-spin-button]:appearance-none"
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
                      variant="ghost"
                      :aria-label="`Augmenter la quantité de ${line.product.title}`"
                      @click="updateQuantity(line.productId, line.quantity + 1, line.product.stock)"
                    >
                      <Plus class="size-4.5" />
                    </Button>
                  </div>

                  <p class="ml-auto font-heading text-lg font-extrabold tracking-[-0.03em]" :class="{ 'md:min-w-36 md:text-right md:text-2xl': isPage }">
                    {{ formatPrice(line.product.price * line.quantity) }}
                  </p>

                  <Button size="icon" variant="ghost" class="absolute -top-2 -right-2" :class="{ 'md:static': isPage }" :aria-label="`Retirer ${line.product.title} du panier`" @click="remove(line.productId, line.product.title)">
                    <Trash2 class="size-5" />
                  </Button>
                </div>
              </div>
            </div>

            <div v-else class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p class="text-muted-foreground">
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

            <ul v-if="lineDiscounts(line.productId).length > 0" class="flex flex-wrap gap-1.5">
              <li v-for="discount in lineDiscounts(line.productId)" :key="discount.label" class="light-surface rounded-[14px] bg-mint px-3 py-1 text-sm font-semibold">
                {{ discount.label }} : −{{ formatPriceCents(discount.amountCents) }}
              </li>
            </ul>

            <div role="alert">
              <p v-if="errors.has(line.productId)" :id="`${errorIdPrefix}-${line.productId}`" class="font-semibold text-destructive">
                {{ errors.get(line.productId) }}
              </p>
            </div>
          </li>
        </ul>

        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button variant="ghost" size="sm" class="self-start px-2 underline underline-offset-4">Vider le panier</Button>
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
      </div>

      <div class="flex flex-col gap-5 light-surface rounded-[1.75rem] bg-petal p-5" :class="{ 'md:rounded-[2.5rem] md:p-8': isPage }">
        <form class="flex flex-col gap-1.5" @submit.prevent="applyPromoCode">
          <label :for="promoFieldId" class="font-semibold">Code promo</label>
          <div class="flex gap-2">
            <Input :id="promoFieldId" v-model="promoInput" class="min-w-0" placeholder="TROYES10" autocomplete="off" />
            <Button type="submit" variant="outline">Appliquer</Button>
          </div>
        </form>

        <CartTotals :summary="summary" />

        <slot name="action" />
      </div>
    </div>
  </div>
</template>
