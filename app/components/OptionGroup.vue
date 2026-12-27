<script setup lang="ts" generic="T extends string">
defineProps<{
  legend: string
  /** Name shared by the radio buttons. */
  name: string
  options: readonly { value: T, label: string }[]
}>()

const selected = defineModel<T>({ required: true })
</script>

<template>
  <fieldset>
    <legend class="mb-2 font-heading text-xl font-extrabold tracking-[-0.03em]">{{ legend }}</legend>
    <div class="flex flex-wrap gap-2">
      <label
        v-for="option in options"
        :key="option.value"
        class="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-input px-4.5 font-semibold has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
      >
        <input v-model="selected" type="radio" :name="name" :value="option.value" class="sr-only">
        {{ option.label }}
      </label>
    </div>
  </fieldset>
</template>
