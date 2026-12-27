<script setup lang="ts">
import { getContactErrors, type CheckoutContact } from '#shared/checkout'
import FormErrorSummary from '@/components/FormErrorSummary.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const emit = defineEmits<{ back: [], next: [] }>()

const FIELDS: { name: keyof CheckoutContact, label: string, autocomplete: string, type?: string, inputmode?: 'numeric' }[] = [
  { name: 'fullName', label: 'Nom', autocomplete: 'name' },
  { name: 'address', label: 'Adresse', autocomplete: 'street-address' },
  { name: 'postalCode', label: 'Code postal', autocomplete: 'postal-code', inputmode: 'numeric' },
  { name: 'city', label: 'Ville', autocomplete: 'address-level2' },
  { name: 'phone', label: 'Téléphone', autocomplete: 'tel', type: 'tel' }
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
  <form class="flex max-w-lg flex-col gap-4" novalidate @submit.prevent="submit">
    <FormErrorSummary ref="summary" :errors="summaryErrors" />

    <div v-for="field in FIELDS" :key="field.name" class="flex flex-col gap-1.5">
      <label :for="`contact-${field.name}`" class="text-sm font-medium">{{ field.label }} (obligatoire)</label>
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
      <p v-if="errors[field.name]" :id="`contact-${field.name}-error`" class="text-sm text-destructive">
        {{ errors[field.name] }}
      </p>
    </div>

    <div class="mt-2 flex justify-between gap-4">
      <Button type="button" variant="outline" @click="emit('back')">Retour</Button>
      <Button type="submit">Continuer</Button>
    </div>
  </form>
</template>
