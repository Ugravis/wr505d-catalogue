<script setup lang="ts">
import { focusById } from '@/utils/focus'

export interface FormError {
  /** Id of the field the error links to. */
  fieldId: string
  message: string
}

defineProps<{ errors: FormError[] }>()

const titleId = useId()
const summary = useTemplateRef<HTMLDivElement>('summary')

/** Call it after an invalid submission, once the errors are rendered. */
async function focus() {
  await nextTick()
  summary.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div
    v-if="errors.length > 0"
    ref="summary"
    role="group"
    tabindex="-1"
    :aria-labelledby="titleId"
    class="rounded-3xl border-[1.5px] border-destructive bg-background p-5"
  >
    <p :id="titleId" class="font-bold">
      {{ errors.length > 1 ? `${errors.length} erreurs à corriger` : '1 erreur à corriger' }}
    </p>
    <ul class="mt-2 list-disc pl-5 text-destructive">
      <li v-for="error in errors" :key="error.fieldId">
        <a :href="`#${error.fieldId}`" class="underline" @click.prevent="focusById(error.fieldId)">{{ error.message }}</a>
      </li>
    </ul>
  </div>
</template>
