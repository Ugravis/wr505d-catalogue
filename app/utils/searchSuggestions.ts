import type { DummyJsonCategory } from '#types/dummyjson'

/** Lower case, without accents: "beaute" finds "Beauté". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function findCategories(categories: DummyJsonCategory[], search: string, max: number): DummyJsonCategory[] {
  const query = normalize(search)
  if (query === '') return []
  return categories.filter(category => normalize(category.name).includes(query)).slice(0, max)
}
