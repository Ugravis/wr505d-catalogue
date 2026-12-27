/** Pastel surfaces of the design system. The class names are complete so that Tailwind detects them. */
const TONES = {
  petal: 'light-surface bg-petal',
  butter: 'light-surface bg-butter',
  sky: 'light-surface bg-sky',
  mint: 'light-surface bg-mint',
  lilac: 'light-surface bg-lilac'
} as const

type Tone = keyof typeof TONES

/** Chosen by hand so that related categories, often side by side, get different tones. */
const CATEGORY_TONES: Record<string, Tone> = {
  'beauty': 'petal',
  'fragrances': 'butter',
  'furniture': 'lilac',
  'groceries': 'sky',
  'home-decoration': 'mint',
  'kitchen-accessories': 'butter',
  'laptops': 'lilac',
  'mens-shirts': 'sky',
  'mens-shoes': 'mint',
  'mens-watches': 'lilac',
  'mobile-accessories': 'sky',
  'motorcycle': 'petal',
  'skin-care': 'mint',
  'smartphones': 'petal',
  'sports-accessories': 'mint',
  'sunglasses': 'butter',
  'tablets': 'lilac',
  'tops': 'petal',
  'vehicle': 'sky',
  'womens-bags': 'petal',
  'womens-dresses': 'lilac',
  'womens-jewellery': 'sky',
  'womens-shoes': 'butter',
  'womens-watches': 'mint'
}

const TONE_CLASSES = Object.values(TONES)

/** Background of the tiles of a category; an unknown category falls back on the first tone. */
export function getCategoryToneClass(category: string): string {
  return TONES[CATEGORY_TONES[category] ?? 'petal']
}

/** Same tones, cycled for lists without a category (e.g. the reviews). */
export function getToneClassByIndex(index: number): string {
  return TONE_CLASSES[index % TONE_CLASSES.length] ?? TONES.petal
}
