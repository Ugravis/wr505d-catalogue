import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ProductReviews from '~/components/ProductReviews.vue'
import type { Review } from '#types/dummyjson'

const reviews: Review[] = [
  { rating: 5, comment: 'Great', date: '2025-03-12T10:00:00.000Z', reviewerName: 'Ana' },
  { rating: 4, comment: 'Good', date: '2025-03-11T10:00:00.000Z', reviewerName: 'Bob' },
  { rating: 1, comment: 'Bad', date: '2025-03-13T10:00:00.000Z', reviewerName: 'Cid' }
]

const mountReviews = (route = '/produits/1') => mountSuspended(ProductReviews, { props: { reviews }, route })
type Wrapper = Awaited<ReturnType<typeof mountReviews>>
const comments = (wrapper: Wrapper) => wrapper.findAll('li > p').map(item => item.text())

const toggle = (wrapper: Wrapper, stars: number) => wrapper.get(`button[aria-label^="${stars} étoile"]`).trigger('click')

/** Navigation is asynchronous: wait for the URL to settle. */
const expectQuery = (query: Record<string, string>) =>
  vi.waitFor(() => expect(useRouter().currentRoute.value.query).toEqual(query))

describe('ProductReviews', () => {
  beforeEach(() => useRouter().replace('/'))

  it('shows the average, the count and the most recent reviews first', async () => {
    const wrapper = await mountReviews()
    expect(wrapper.text()).toContain('3,3 / 5')
    expect(wrapper.text()).toContain('sur 3 avis')
    expect(comments(wrapper)).toEqual(['Bad', 'Great', 'Good'])
  })

  it('reads the sort and the ratings from the URL', async () => {
    const wrapper = await mountReviews('/produits/1?avis_tri=note_desc&avis_notes=4,5')
    expect(comments(wrapper)).toEqual(['Great', 'Good'])
    expect(wrapper.findAll('button[aria-pressed="true"]')).toHaveLength(2)
  })

  it('combines ratings from the histogram, syncs the URL and resets', async () => {
    const wrapper = await mountReviews('/produits/1?q=mascara')
    await toggle(wrapper, 5)
    await expectQuery({ q: 'mascara', avis_notes: '5' })
    await toggle(wrapper, 4)
    await expectQuery({ q: 'mascara', avis_notes: '4,5' })
    expect(comments(wrapper)).toEqual(['Great', 'Good'])

    await wrapper.findAll('button').find(button => button.text() === 'Réinitialiser')!.trigger('click')
    await expectQuery({ q: 'mascara' })
    expect(comments(wrapper)).toHaveLength(3)
  })

  it('explains an empty result', async () => {
    const wrapper = await mountReviews('/produits/1?avis_notes=2')
    expect(wrapper.text()).toContain('Aucun avis ne correspond aux notes sélectionnées.')
  })

  it('draws an accessible SVG with bars proportional to the percentages', async () => {
    const wrapper = await mountReviews()
    const svg = wrapper.get('svg[role="img"]')
    expect(svg.attributes('viewBox')).toBeDefined()
    expect(svg.attributes('width')).toBeUndefined()
    expect(svg.get('desc').text()).toContain('5 étoiles : 1 avis, 34 %')
    const widths = svg.findAll('rect.fill-primary').map(rect => Number(rect.attributes('width')))
    expect(widths[0]! / widths[1]!).toBeCloseTo(34 / 33)
    expect(widths[2]).toBe(0)
  })
})
