import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, nextTick } from 'vue'
import { useCompareStore } from '~/stores/compare'
import { COMPARE_FULL_MESSAGE } from '#shared/compare'

async function getStore() {
  let store!: ReturnType<typeof useCompareStore>

  await mountSuspended(defineComponent({
    setup() {
      store = useCompareStore()
      return () => null
    }
  }))

  // Shared singleton across tests: start each one from an empty selection.
  store.clear()
  return store
}

describe('useCompareStore', () => {
  it('toggles a product in and out of the selection', async () => {
    const compare = await getStore()

    compare.toggle(3)
    expect(compare.ids).toEqual([3])
    expect(compare.has(3)).toBe(true)

    compare.toggle(3)
    expect(compare.ids).toEqual([])
  })

  it('refuses a 4th product and announces it', async () => {
    const compare = await getStore()
    compare.add(1)
    compare.add(2)
    compare.add(3)

    const result = compare.add(4)
    await nextTick()

    expect(result).toEqual({ success: false, message: COMPARE_FULL_MESSAGE })
    expect(compare.ids).toEqual([1, 2, 3])
    expect(compare.isFull).toBe(true)
    expect(compare.announcement).toBe(COMPARE_FULL_MESSAGE)
  })

  it('still lets the user remove a product when full', async () => {
    const compare = await getStore()
    compare.replace([1, 2, 3])

    compare.toggle(2)

    expect(compare.ids).toEqual([1, 3])
  })

  it('normalizes a replaced selection', async () => {
    const compare = await getStore()

    compare.replace([5, 5, 6, 7, 8])

    expect(compare.ids).toEqual([5, 6, 7])
  })
})
