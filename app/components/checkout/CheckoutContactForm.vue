<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { getContactErrors, type CheckoutContact } from '#shared/checkout'
import FormErrorSummary from '@/components/FormErrorSummary.vue'
import MobileActionBar from '@/components/MobileActionBar.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const emit = defineEmits<{ back: [], next: [] }>()

const FIELDS: { name: keyof CheckoutContact, label: string, autocomplete: string, type?: string, inputmode?: 'numeric', isWide?: boolean }[] = [
  { name: 'fullName', label: 'Nom', autocomplete: 'name', isWide: true },
  { name: 'address', label: 'Adresse', autocomplete: 'street-address', isWide: true },
  { name: 'postalCode', label: 'Code postal', autocomplete: 'postal-code', inputmode: 'numeric' },
  { name: 'city', label: 'Ville', autocomplete: 'address-level2' },
  { name: 'phone', label: 'Téléphone', autocomplete: 'tel', type: 'tel', isWide: true }
]

const auth = useAuthStore()
const checkout = useCheckoutStore()
const api = useApiFetch()

const submitted = ref(false)
const errors = computed(() => submitted.value ? getContactErrors(checkout.contact) : {})
const summaryErrors = computed(() => FIELDS.flatMap(({ name }) => {
  const message = errors.value[name]
  return message ? [{ fieldId: `contact-${name}`, message }] : []
}))
const summary = useTemplateRef('summary')

onMounted(async () => {
  const userId = auth.user?.id
  if (userId === undefined || checkout.contactOwnerId === userId) return

  checkout.claimContact(userId)
  try {
    const profile = await api<CheckoutContact>('/api/checkout/contact')
    if (checkout.contactOwnerId === userId) checkout.prefillContact(profile)
  } catch {
    // Prefilling is a convenience: the user can still fill the form by hand.
  }
})

async function submit() {
  submitted.value = true
  if (summaryErrors.value.length > 0) {
    await summary.value?.focus()
    return
  }
  emit('next')
}
</script>

<template>
  <form class="grid max-w-3xl gap-x-4 gap-y-4.5 sm:grid-cols-2" novalidate @submit.prevent="submit">
    <FormErrorSummary ref="summary" :errors="summaryErrors" class="sm:col-span-2" />

    <div v-for="field in FIELDS" :key="field.name" class="flex flex-col gap-1.5" :class="{ 'sm:col-span-2': field.isWide }">
      <label :for="`contact-${field.name}`" class="font-semibold">{{ field.label }} (obligatoire)</label>
      <Input
        :id="`contact-${field.name}`"
        :model-value="checkout.contact[field.name]"
        :name="field.name"
        :type="field.type ?? 'text'"
        :inputmode="field.inputmode"
        :autocomplete="field.autocomplete"
        :aria-invalid="Boolean(errors[field.name])"
        :aria-describedby="errors[field.name] ? `contact-${field.name}-error` : undefined"
        aria-required="true"
        @update:model-value="value => checkout.contact[field.name] = String(value)"
      />
      <p v-if="errors[field.name]" :id="`contact-${field.name}-error`" class="font-semibold text-destructive">
        {{ errors[field.name] }}
      </p>
    </div>

    <MobileActionBar class="sm:col-span-2 md:mt-3 md:justify-between">
      <Button type="button" variant="outline" class="max-md:size-12 max-md:px-0" @click="emit('back')">
        <ArrowLeft class="size-5" aria-hidden="true" />
        <span class="max-md:sr-only">Retour</span>
      </Button>
      <Button type="submit" class="max-md:flex-1">Continuer</Button>
    </MobileActionBar>
  </form>
</template>
