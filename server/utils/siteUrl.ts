import type { H3Event } from 'h3'

/** Origin of the public URLs, from NUXT_PUBLIC_SITE_URL or else from the request. */
export function getSiteUrl(event: H3Event): string {
  return useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
}
