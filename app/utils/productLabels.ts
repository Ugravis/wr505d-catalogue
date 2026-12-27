/** DummyJSON only speaks English: French labels for the values taken from a closed list. */
const CATEGORY_LABELS: Record<string, string> = {
  'beauty': 'Beauté',
  'fragrances': 'Parfums',
  'furniture': 'Meubles',
  'groceries': 'Alimentation',
  'home-decoration': 'Décoration',
  'kitchen-accessories': 'Cuisine',
  'laptops': 'Ordinateurs portables',
  'mens-shirts': 'Chemises homme',
  'mens-shoes': 'Chaussures homme',
  'mens-watches': 'Montres homme',
  'mobile-accessories': 'Accessoires mobiles',
  'motorcycle': 'Motos',
  'skin-care': 'Soins de la peau',
  'smartphones': 'Smartphones',
  'sports-accessories': 'Sport',
  'sunglasses': 'Lunettes de soleil',
  'tablets': 'Tablettes',
  'tops': 'Hauts',
  'vehicle': 'Voitures',
  'womens-bags': 'Sacs femme',
  'womens-dresses': 'Robes',
  'womens-jewellery': 'Bijoux',
  'womens-shoes': 'Chaussures femme',
  'womens-watches': 'Montres femme'
}

const AVAILABILITY_LABELS: Record<string, string> = {
  'In Stock': 'En stock',
  'Low Stock': 'Stock limité',
  'Out of Stock': 'Rupture de stock'
}

const UNITS: Record<string, readonly [singular: string, plural: string]> = {
  'business day': ['jour ouvré', 'jours ouvrés'],
  'week': ['semaine', 'semaines'],
  'month': ['mois', 'mois'],
  'year': ['an', 'ans']
}

/** `3 year` or `1-2 business days`; null when the duration is not recognized. */
function translateDuration(text: string): string | null {
  const [, min, max, unit = ''] = /^(\d+)(?:-(\d+))? ([a-z ]+?)s?$/.exec(text) ?? []
  const labels = UNITS[unit]
  if (min === undefined || !labels) return null
  const last = max ?? min
  return `${max === undefined ? min : `${min} à ${max}`} ${Number(last) > 1 ? labels[1] : labels[0]}`
}

/** The other functions share this rule: an unknown value is displayed as received. */
export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category
}

export function getAvailabilityLabel(status: string): string {
  return AVAILABILITY_LABELS[status] ?? status
}

export function getWarrantyLabel(warranty: string): string {
  if (warranty === 'No warranty') return 'Aucune'
  if (warranty === 'Lifetime warranty') return 'À vie'
  return translateDuration(warranty.replace(/ warranty$/, '')) ?? warranty
}

export function getShippingLabel(shipping: string): string {
  if (shipping === 'Ships overnight') return 'Expédié le lendemain'
  const duration = translateDuration(shipping.replace(/^Ships in /, ''))
  return duration ? `Expédié sous ${duration}` : shipping
}
