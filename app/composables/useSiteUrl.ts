/** Builds absolute URLs, from NUXT_PUBLIC_SITE_URL or else from the current origin. */
export function useSiteUrl() {
  const { siteUrl } = useRuntimeConfig().public
  const base = siteUrl || useRequestURL().origin
  return (path: string) => new URL(path, base).href
}
