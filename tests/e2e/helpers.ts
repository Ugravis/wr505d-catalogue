import type { Page } from '@playwright/test'

/** The server-rendered page ignores clicks and typing until it is hydrated. */
export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction(() => window.useNuxtApp?.().isHydrating === false)
}
