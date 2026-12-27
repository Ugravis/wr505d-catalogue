<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import OptionGroup from '@/components/OptionGroup.vue'
import { TEXT_SIZE_OPTIONS, THEME_OPTIONS, type AccessibilityPreferences } from '@/utils/preferences'

type BooleanPreference = Exclude<keyof AccessibilityPreferences, 'textSize'>

const SWITCHES: { key: BooleanPreference, label: string, description: string }[] = [
  { key: 'highContrast', label: 'Contraste renforcé', description: 'Textes et bordures plus marqués.' },
  { key: 'textSpacing', label: 'Texte espacé', description: 'Lettres, mots et lignes plus écartés.' },
  { key: 'underlineLinks', label: 'Liens soulignés', description: 'Les liens se repèrent sans la couleur.' },
  { key: 'reduceMotion', label: 'Animations réduites', description: 'Arrête les mouvements décoratifs.' }
]

const store = usePreferencesStore()
const status = ref('')

async function reset() {
  store.reset()
  // Emptied first so that the same message is announced again.
  status.value = ''
  await nextTick()
  status.value = 'Réglages par défaut rétablis.'
}
</script>

<template>
  <Sheet @update:open="status = ''">
    <SheetTrigger as-child>
      <slot />
    </SheetTrigger>

    <SheetContent class="w-full gap-0 overflow-y-auto border-l-0 sm:max-w-md md:rounded-l-[2.5rem]">
      <SheetHeader class="p-6 pr-18">
        <SheetTitle>Accessibilité</SheetTitle>
        <SheetDescription>Vos réglages s'appliquent tout de suite et restent enregistrés sur cet appareil.</SheetDescription>
      </SheetHeader>

      <div class="flex flex-col gap-6 px-6 pb-6">
        <OptionGroup v-model="store.theme" name="theme" legend="Thème" :options="THEME_OPTIONS" />
        <OptionGroup
          :model-value="store.preferences.textSize"
          name="text-size"
          legend="Taille du texte"
          :options="TEXT_SIZE_OPTIONS"
          @update:model-value="textSize => store.update({ textSize })"
        />

        <ul class="flex flex-col gap-2">
          <li v-for="item in SWITCHES" :key="item.key">
            <label class="flex cursor-pointer items-center justify-between gap-4 rounded-3xl bg-muted px-5 py-3.5">
              <span>
                <span class="block font-semibold">{{ item.label }}</span>
                <span :id="`preference-${item.key}`" class="block text-[0.9375rem] text-muted-foreground">{{ item.description }}</span>
              </span>
              <input
                type="checkbox"
                class="size-6 shrink-0 accent-primary"
                :checked="store.preferences[item.key]"
                :aria-label="item.label"
                :aria-describedby="`preference-${item.key}`"
                @change="store.update({ [item.key]: !store.preferences[item.key] })"
              >
            </label>
          </li>
        </ul>

        <div>
          <Button type="button" variant="outline" class="w-full" @click="reset">Rétablir les réglages par défaut</Button>
          <!-- Always rendered: a live region must exist before its content changes to be announced. -->
          <p role="status" class="mt-2 min-h-6 text-center font-semibold">{{ status }}</p>
        </div>
      </div>
    </SheetContent>
  </Sheet>
</template>
