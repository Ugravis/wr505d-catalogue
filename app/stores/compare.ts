import { defineStore } from 'pinia'
import { COMPARE_COOKIE_MAX_AGE, COMPARE_COOKIE_NAME, COMPARE_FULL_MESSAGE, COMPARE_MAX_PRODUCTS, decodeCompareCookie, parseCompareIds, type CompareActionResult } from '#shared/compare'

export const useCompareStore = defineStore('compare', () => {
  // Ids only: the cookie stays tiny and is readable during SSR.
  const ids = useCookie<number[]>(COMPARE_COOKIE_NAME, {
    default: () => [],
    decode: decodeCompareCookie,
    maxAge: COMPARE_COOKIE_MAX_AGE,
    sameSite: 'lax',
    path: '/'
  })

  /** Last message for screen readers, rendered in an aria-live region by the compare bar. */
  const announcement = ref('')

  const count = computed(() => ids.value.length)
  const isFull = computed(() => count.value >= COMPARE_MAX_PRODUCTS)

  function has(productId: number): boolean {
    return ids.value.includes(productId)
  }

  function announce(message: string) {
    // Reset first so the same message is announced again on a repeated attempt.
    announcement.value = ''
    nextTick(() => {
      announcement.value = message
    })
  }

  function add(productId: number): CompareActionResult {
    if (has(productId)) return { success: true }
    if (isFull.value) {
      announce(COMPARE_FULL_MESSAGE)
      return { success: false, message: COMPARE_FULL_MESSAGE }
    }
    ids.value = [...ids.value, productId]
    return { success: true }
  }

  function remove(productId: number) {
    ids.value = ids.value.filter(id => id !== productId)
  }

  function toggle(productId: number): CompareActionResult {
    if (!has(productId)) return add(productId)
    remove(productId)
    return { success: true }
  }

  function replace(nextIds: number[]) {
    ids.value = parseCompareIds(nextIds)
  }

  function clear() {
    ids.value = []
  }

  return { ids, announcement, count, isFull, has, announce, add, remove, toggle, replace, clear }
})
