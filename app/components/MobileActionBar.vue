<template>
  <!-- Fixed at the bottom of the screen on mobile, in the flow of the page from the `md` breakpoint. -->
  <div class="flex items-center gap-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t-[1.5px] max-md:bg-background max-md:px-4 max-md:pt-3 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
    <slot />
  </div>
</template>
