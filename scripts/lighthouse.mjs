// Audits the production build (`npm run build` first) with Lighthouse, navigation mode on mobile,
// and fails when a page is below the accessibility threshold.
// Usage: node scripts/lighthouse.mjs [output directory]
//
// Lighthouse CI cannot reach the last steps of the checkout funnel: they need a session cookie and
// the sessionStorage of the tab. The funnel is therefore driven with Puppeteer, in the audited tab.
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import lighthouse from 'lighthouse'
import puppeteer from 'puppeteer-core'

const MIN_SCORE = 95
const PORT = 4174
const BASE_URL = `http://localhost:${PORT}`
const outputDir = process.argv[2] ?? 'docs/lighthouse'

const results = []

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      await fetch(`${BASE_URL}/connexion`)
      return
    } catch {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }
  throw new Error('The production server did not start: run `npm run build` first.')
}

/** Audits a path in the given tab, keeping its cookies and sessionStorage. */
async function audit(page, name, path, expectedTitle) {
  const run = await lighthouse(`${BASE_URL}${path}`, {
    output: 'html',
    logLevel: 'error',
    onlyCategories: ['accessibility'],
    formFactor: 'mobile',
    disableStorageReset: true
  }, undefined, page)
  if (!run) throw new Error(`No Lighthouse result for ${name}`)

  const { lhr, report } = run
  // Guards against auditing another page than the intended one, e.g. after a redirect.
  const title = await page.title()
  if (!title.includes(expectedTitle)) throw new Error(`${name}: unexpected page "${title}"`)

  const score = Math.round((lhr.categories.accessibility.score ?? 0) * 100)
  const failures = lhr.categories.accessibility.auditRefs
    .map(({ id }) => lhr.audits[id])
    .filter(({ score }) => score !== null && score < 1)
    .map(({ id }) => id)
  results.push({ name, path, title, score })
  console.log(`${score} ${name} ${failures.join(', ')}`)
  await writeFile(join(outputDir, `${name}.html`), Array.isArray(report) ? report[0] : report)
}

async function clickButton(page, name) {
  await page.locator(`::-p-aria([name="${name}"][role="button"])`).click()
}

async function waitForHeading(page, text) {
  await page.waitForFunction(expected => document.querySelector('h1')?.textContent?.trim() === expected, {}, text)
}

async function auditSite(page) {
  await audit(page, 'accueil', '/', 'Produits')
  await audit(page, 'catalogue', '/produits', 'Produits')
  await audit(page, 'fiche-produit', '/produits/1', 'Essence Mascara')
  await audit(page, 'comparateur', '/comparer?ids=1,2,3', 'Comparateur')
}

async function auditCheckout(page) {
  await page.goto(`${BASE_URL}/produits/1`, { waitUntil: 'networkidle0' })
  await clickButton(page, 'Ajouter au panier')
  await page.waitForFunction(() => document.cookie.includes('cart='))

  await audit(page, 'commande-2-connexion', '/connexion?redirect=/commande', 'Étape 2 sur 5')
  await page.goto(`${BASE_URL}/connexion?redirect=/commande`, { waitUntil: 'networkidle0' })
  await page.locator('#username').fill('emilys')
  await page.locator('#password').fill('emilyspass')
  await clickButton(page, 'Se connecter')
  await waitForHeading(page, 'Panier')

  await audit(page, 'commande-1-panier', '/commande?etape=panier', 'Étape 1 sur 5')
  await audit(page, 'commande-3-coordonnees', '/commande?etape=coordonnees', 'Étape 3 sur 5')

  // Prefilled from the demo account.
  await page.waitForFunction(() => document.querySelector('#contact-phone')?.value)
  await clickButton(page, 'Continuer')
  await waitForHeading(page, 'Livraison et paiement')
  await audit(page, 'commande-4-paiement', '/commande?etape=paiement', 'Étape 4 sur 5')

  await page.locator('#payment-carte').click()
  await clickButton(page, 'Confirmer la commande')
  await waitForHeading(page, 'Confirmation')
  await audit(page, 'commande-5-confirmation', '/commande?etape=confirmation', 'Étape 5 sur 5')
}

function renderSummary() {
  const rows = results
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map(({ name, path, title, score }) => `| [${name}](${name}.html) | \`${path}\` | ${title} | ${score} |`)
  return `# Rapports Lighthouse

Générés par \`npm run lighthouse\` sur le build de production : mode navigation, mobile, catégorie accessibilité. Seuil bloquant en CI : ${MIN_SCORE}.

\`/\` redirige vers \`/produits\` : l'accueil et le catalogue sont la même page.

| Rapport | URL | Titre de la page | Accessibilité |
| --- | --- | --- | --- |
${rows.join('\n')}
`
}

await mkdir(outputDir, { recursive: true })
const server = spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'inherit' })
let browser
try {
  await waitForServer()
  browser = await puppeteer.launch({ executablePath: chromium.executablePath(), args: process.env.CI ? ['--no-sandbox'] : [] })
  const page = await browser.newPage()
  await auditSite(page)
  await auditCheckout(page)
  await writeFile(join(outputDir, 'README.md'), renderSummary())
} finally {
  await browser?.close()
  server.kill()
}

if (results.some(({ score }) => score < MIN_SCORE)) {
  console.error(`Accessibility score below ${MIN_SCORE}.`)
  process.exitCode = 1
}
