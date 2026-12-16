import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'
import { useRecentlyViewedStore } from '~/stores/recentlyViewed'

async function getStore() {
  let store!: ReturnType<typeof useRecentlyViewedStore>

  await mountSuspended(defineComponent({
    setup() {
      store = useRecentlyViewedStore()
      return () => null
    }
  }))

  // Shared singleton across tests: start each one from an empty history.
  store.clear()
  return store
}

describe('useRecentlyViewedStore', () => {
  it('records visits most recent first, without duplicates', async () => {
    const history = await getStore()

    history.record(1)
    history.record(2)
    history.record(1)

    expect(history.ids).toEqual([1, 2])
  })

  it('clears the history', async () => {
    const history = await getStore()
    history.record(4)

    history.clear()

    expect(history.ids).toEqual([])
  })
})
