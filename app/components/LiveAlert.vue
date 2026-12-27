<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'

defineProps<{ message: string }>()
</script>

<template>
  <!-- Always rendered: a live region must exist before its content changes to be announced. -->
  <div role="alert" aria-live="assertive">
    <Alert v-if="message" role="presentation" variant="destructive">
      <AlertDescription>{{ message }}</AlertDescription>
    </Alert>
  </div>
</template>
