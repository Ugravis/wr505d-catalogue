import { expect, it } from 'vitest'
import { buildSitemap } from '../../shared/sitemap'

it('lists the URLs, escaped for XML', () => {
  const xml = buildSitemap(['https://shop.test/a?b=1&c=2'])
  expect(xml).toContain('<loc>https://shop.test/a?b=1&amp;c=2</loc>')
  expect(xml.startsWith('<?xml')).toBe(true)
})
