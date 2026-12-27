import { getCategoryLabel } from '@/utils/productLabels'
import type { DummyJsonCategory } from '#types/dummyjson'

export function useCategories() {
  const { data } = useAsyncData<DummyJsonCategory[]>(
    'categories-list',
    () => $fetch<DummyJsonCategory[]>('/api/categories'),
    {
      default: () => [],
      transform: categories => categories
        .map(category => ({ ...category, name: getCategoryLabel(category.slug) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    }
  )

  return { categories: data }
}
