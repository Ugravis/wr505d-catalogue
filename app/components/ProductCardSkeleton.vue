<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <div class="flex h-full flex-col gap-3">
    <Skeleton class="aspect-square w-full rounded-[1.625rem] md:rounded-[2rem]" />
    <Skeleton class="h-5 w-3/4" />
    <Skeleton class="h-6 w-20" />
  </div>
</template>
