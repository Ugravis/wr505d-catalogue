/** A route rather than a static file: the sitemap must be given as an absolute URL. */
export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-Agent: *\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', getSiteUrl(event)).href}\n`
})
