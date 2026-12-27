/** Declares the reference URL of the page: the same content exists under many query strings. */
export function useCanonical(path: MaybeRefOrGetter<string>) {
  const toSiteUrl = useSiteUrl()
  const url = computed(() => toSiteUrl(toValue(path)))

  useHead({ link: [{ rel: 'canonical', href: url }] })
  useSeoMeta({ ogUrl: url })
}
