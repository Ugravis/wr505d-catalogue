import { expect, test, type Page } from '@playwright/test'
import type { AccountCart } from '../../shared/cart'
import { emptyContact } from '../../shared/checkout'

const PRODUCT_A = { id: 1, title: 'Essence Mascara Lash Princess' }
const PRODUCT_B = { id: 2, title: 'Eyeshadow Palette with Mirror' }
const PRODUCT_C = { id: 3, title: 'Powder Canister' }

/** Both sides hold A, only the account holds C: A × 3, B × 1 and C × 1 are expected. */
const ACCOUNT_CART: AccountCart = {
  items: [{ productId: PRODUCT_A.id, quantity: 3 }, { productId: PRODUCT_C.id, quantity: 1 }],
  stockById: { [PRODUCT_A.id]: 50, [PRODUCT_C.id]: 50 }
}

/** The server-rendered page ignores clicks and typing until it is hydrated. */
async function gotoHydrated(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction(() => window.useNuxtApp?.().isHydrating === false)
}

async function addFromCatalogue(page: Page, title: string, quantity: number) {
  await gotoHydrated(page, '/produits')
  await page.getByRole('searchbox', { name: 'Rechercher un produit' }).fill(title)
  await page.getByRole('heading', { name: title }).getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  await page.getByLabel('Quantité', { exact: true }).fill(String(quantity))
  await page.getByRole('button', { name: 'Ajouter au panier' }).click()
  await expect(page.getByText('Ajouté au panier.')).toBeVisible()
}

async function logIn(page: Page, username: string, password: string) {
  await page.getByLabel('Nom d\'utilisateur').fill(username)
  await page.getByLabel('Mot de passe').fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
}

async function expectStep(page: Page, position: number, label: string) {
  await expect(page.getByRole('heading', { level: 1, name: label })).toBeFocused()
  await expect(page).toHaveTitle(`Étape ${position} sur 5 – ${label} · ChampaShop`)
  await expect(page.getByRole('navigation', { name: 'Étapes de la commande' }).locator('[aria-current="step"]')).toContainText(label)
}

async function expectQuantity(page: Page, title: string, quantity: number) {
  await expect(page.getByLabel(`Quantité pour ${title}`)).toHaveValue(String(quantity))
}

test('guest → login → cart merge → order', async ({ page }) => {
  await page.route('**/api/cart/account', route => route.fulfill({ json: ACCOUNT_CART }))
  // Blank profile: nothing is prefilled, every field is typed.
  await page.route('**/api/checkout/contact', route => route.fulfill({ json: emptyContact() }))

  await test.step('add A × 2 and B × 1 as a guest', async () => {
    await addFromCatalogue(page, PRODUCT_A.title, 2)
    await addFromCatalogue(page, PRODUCT_B.title, 1)
  })

  await test.step('the funnel redirects guests to the login page', async () => {
    await gotoHydrated(page, '/commande')
    await expect(page).toHaveURL('/connexion?redirect=/commande')
    await expect(page).toHaveTitle('Étape 2 sur 5 – Connexion · ChampaShop')
  })

  await test.step('log in and get the merged cart', async () => {
    await logIn(page, 'emilys', 'emilyspass')
    await expectStep(page, 1, 'Panier')
    await expectQuantity(page, PRODUCT_A.title, 3)
    await expectQuantity(page, PRODUCT_B.title, 1)
    await expectQuantity(page, PRODUCT_C.title, 1)
    await expect(page.getByRole('spinbutton')).toHaveCount(3)
  })

  await test.step('changing a quantity keeps the keyboard focus', async () => {
    const increase = page.getByRole('button', { name: `Augmenter la quantité de ${PRODUCT_B.title}` })
    await increase.press('Enter')
    await expectQuantity(page, PRODUCT_B.title, 2)
    await expect(increase).toBeFocused()
    await page.getByRole('button', { name: `Diminuer la quantité de ${PRODUCT_B.title}` }).press('Enter')
    await expectQuantity(page, PRODUCT_B.title, 1)
  })

  await test.step('fill the contact details with the keyboard only', async () => {
    await page.getByRole('button', { name: 'Continuer' }).press('Enter')
    await expectStep(page, 3, 'Coordonnées')

    const values = [
      ['Nom', 'Emily Johnson'],
      ['Adresse', '12 rue de la République'],
      ['Code postal', '10000'],
      ['Ville', 'Troyes'],
      ['Téléphone', '06 12 34 56 78']
    ] as const
    for (const [label, value] of values) {
      await page.keyboard.press('Tab')
      await expect(page.getByLabel(label)).toBeFocused()
      await page.keyboard.type(value)
    }
    await page.keyboard.press('Enter')
    await expectStep(page, 4, 'Livraison et paiement')
  })

  await test.step('choose the payment method and confirm', async () => {
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await expect(page.getByRole('radio', { name: 'Carte' })).toBeChecked()
    const confirm = page.getByRole('button', { name: 'Confirmer la commande' })
    // Disabled until the prices are loaded.
    await expect(confirm).toBeEnabled()
    await confirm.press('Enter')

    await expectStep(page, 5, 'Confirmation')
    await expect(page.getByText(/votre commande n° \d+ est enregistrée/)).toBeVisible()
  })

  await test.step('the cart is empty', async () => {
    await gotoHydrated(page, '/panier')
    await expect(page.getByText('Votre panier est vide')).toBeVisible()
  })
})

test('announces invalid credentials', async ({ page }) => {
  await gotoHydrated(page, '/connexion')
  await logIn(page, 'emilys', 'wrong-password')

  await expect(page.getByRole('alert')).toHaveText('Identifiants invalides.')
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeFocused()
  await expect(page).toHaveURL('/connexion')
})

test('sums up the errors of an invalid form, with links to the fields', async ({ page }) => {
  await gotoHydrated(page, '/connexion')
  await page.getByRole('button', { name: 'Se connecter' }).press('Enter')

  await expect(page.getByRole('group', { name: '2 erreurs à corriger' })).toBeFocused()
  const password = page.getByLabel('Mot de passe')
  await expect(password).toHaveAttribute('aria-invalid', 'true')
  await expect(password).toHaveAccessibleDescription('Saisissez votre mot de passe.')

  await page.getByRole('link', { name: 'Saisissez votre mot de passe.' }).press('Enter')
  await expect(password).toBeFocused()
})

test('the skip link is the first focusable element', async ({ page }) => {
  await gotoHydrated(page, '/produits')
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Aller au contenu' })
  await expect(skipLink).toBeFocused()
  await skipLink.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})
