import { expect, test } from '@playwright/test'
import { gotoHydrated } from './helpers'

test('browses with the tab bar and keeps a favorite', async ({ page }) => {
  await gotoHydrated(page, '/produits')
  const tabs = page.getByRole('navigation', { name: 'Navigation principale' })
  await expect(tabs.getByRole('link', { name: 'Produits' })).toHaveAttribute('aria-current', 'page')

  await page.getByRole('button', { name: /^Ajouter .+ aux favoris$/ }).first().click()
  await tabs.getByRole('link', { name: /^Favoris ?, 1 produit$/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Favoris' })).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(1)

  await page.getByRole('button', { name: /aux favoris$/ }).click()
  await expect(page.getByText('Aucun favori pour le moment')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Favoris' })).toBeFocused()
})

test('filters the catalogue in the bottom panel', async ({ page }) => {
  await gotoHydrated(page, '/produits')
  await page.getByRole('button', { name: 'Filtres' }).click()
  const panel = page.getByRole('dialog', { name: 'Filtres' })
  await panel.getByRole('link', { name: 'Beauté' }).click()
  await expect(page).toHaveURL(/category=beauty/)
  await panel.getByRole('button', { name: 'Voir les produits' }).click()

  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Filtres (1)' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Essence Mascara Lash Princess' })).toBeVisible()
})

test('buys from the bar fixed at the bottom of the product page', async ({ page }) => {
  await gotoHydrated(page, '/produits/1')
  await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeHidden()

  const add = page.getByRole('button', { name: 'Ajouter au panier' })
  await expect(add).toBeInViewport()
  await add.click()
  await page.getByRole('link', { name: 'Voir le panier' }).click()
  await expect(page.getByRole('spinbutton', { name: /^Quantité pour/ })).toHaveValue('1')
})

test('no page scrolls sideways', async ({ page }) => {
  for (const path of ['/produits', '/produits/1', '/panier', '/favoris', '/comparer?ids=1,2,3', '/connexion']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBe(0)
  }
})
