import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { gotoHydrated } from './helpers'

const PAGES = ['/produits', '/produits/1', '/produits/117', '/panier', '/favoris', '/comparer?ids=1,2', '/comparer', '/connexion', '/connexion?redirect=/commande', '/introuvable']
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    for (const path of PAGES) {
      test(`${path} has no accessibility violation`, async ({ context, page, baseURL }) => {
        const cookies = { theme, cart: encodeURIComponent('[{"productId":1,"quantity":3}]'), favorites: '1' }
        await context.addCookies(Object.entries(cookies).map(([name, value]) => ({ name, value, url: baseURL })))
        // Without the fade of the pages, which would lower the measured contrasts.
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await gotoHydrated(page, path)

        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.html).join(' | ')}`)).toEqual([])
      })
    }
  })
}
