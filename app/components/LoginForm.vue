<script setup lang="ts">
import FormErrorSummary from '@/components/FormErrorSummary.vue'
import LiveAlert from '@/components/LiveAlert.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const emit = defineEmits<{ success: [] }>()

const auth = useAuthStore()
const { mergeAccountCart } = useCartMerge()

const username = ref('')
const password = ref('')
const pending = ref(false)
const submitted = ref(false)
const errorMessage = ref('')

const usernameError = computed(() => submitted.value && !username.value.trim() ? 'Saisissez votre nom d\'utilisateur.' : '')
const passwordError = computed(() => submitted.value && !password.value ? 'Saisissez votre mot de passe.' : '')
const errors = computed(() => [
  { fieldId: 'username', message: usernameError.value },
  { fieldId: 'password', message: passwordError.value }
].filter(error => error.message))
const summary = useTemplateRef('summary')

async function submit() {
  if (pending.value) return
  submitted.value = true
  errorMessage.value = ''
  if (errors.value.length > 0) {
    await summary.value?.focus()
    return
  }

  pending.value = true
  const result = await auth.login(username.value, password.value)

  if (result.success) {
    await mergeAccountCart()
    emit('success')
  } else {
    errorMessage.value = result.message
  }

  pending.value = false
}
</script>

<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <p class="light-surface rounded-3xl bg-butter px-5 py-3.5 font-semibold">Compte de démo : emilys / emilyspass</p>

    <FormErrorSummary ref="summary" :errors="errors" />

    <div class="flex flex-col gap-1.5">
      <label for="username" class="font-semibold">Nom d'utilisateur (obligatoire)</label>
      <Input
        id="username"
        v-model="username"
        autocomplete="username"
        aria-required="true"
        :aria-invalid="Boolean(usernameError)"
        :aria-describedby="usernameError ? 'username-error' : undefined"
      />
      <p v-if="usernameError" id="username-error" class="font-semibold text-destructive">{{ usernameError }}</p>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="password" class="font-semibold">Mot de passe (obligatoire)</label>
      <Input
        id="password"
        v-model="password"
        type="password"
        autocomplete="current-password"
        aria-required="true"
        :aria-invalid="Boolean(passwordError)"
        :aria-describedby="passwordError ? 'password-error' : undefined"
      />
      <p v-if="passwordError" id="password-error" class="font-semibold text-destructive">{{ passwordError }}</p>
    </div>

    <LiveAlert :message="errorMessage" />

    <!-- aria-disabled rather than disabled: a disabled button would lose the focus. -->
    <Button type="submit" size="lg" :aria-disabled="pending" class="aria-disabled:opacity-50">
      {{ pending ? 'Connexion...' : 'Se connecter' }}
    </Button>
  </form>
</template>
