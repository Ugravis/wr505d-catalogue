import { expect, test } from '@playwright/test'
import { gotoHydrated } from './helpers'

test('suggests products and categories while typing, with the keyboard', async ({ page }) => {
  await gotoHydrated(page, '/produits')
  const search = page.getByRole('combobox', { name: 'Rechercher un produit' })

  await search.pressSequentially('mascara')
  const product = page.getByRole('option', { name: /Essence Mascara Lash Princess/ })
  await expect(product).toBeVisible()
  await search.press('ArrowDown')
  await expect(product).toHaveAttribute('aria-selected', 'true')
  await search.press('Escape')
  await expect(product).toBeHidden()
  await expect(search).toHaveValue('mascara')

  await search.fill('beaute')
  await page.getByRole('option', { name: /Beauté/ }).click()
  await expect(page).toHaveURL('/produits?category=beauty')
  await expect(search).toHaveValue('')
})

test('offers products of the same category', async ({ page }) => {
  await gotoHydrated(page, '/produits/1')
  const similar = page.getByRole('region', { name: 'Dans la même catégorie' })
  await expect(similar.getByRole('article')).toHaveCount(4)
  await expect(similar.getByRole('heading', { name: 'Essence Mascara Lash Princess' })).toHaveCount(0)
})

test('exposes the canonical URL, the structured data and the sitemap', async ({ page, request, baseURL }) => {
  await page.goto('/produits?category=beauty&sort=price-asc&minPrice=5')
  await expect(page).toHaveTitle('Beauté')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${baseURL}/produits?category=beauty`)

  await page.goto('/produits/1?avis_tri=note_desc')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${baseURL}/produits/1`)
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(blocks.map(block => JSON.parse(block)['@type'])).toEqual(['Product', 'BreadcrumbList'])

  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${baseURL}/sitemap.xml`)
  expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${baseURL}/produits/1</loc>`)
})
