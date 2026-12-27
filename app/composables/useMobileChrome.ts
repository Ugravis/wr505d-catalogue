import { isCheckoutPath, isProductPath } from '@/utils/routes'

/**
 * On mobile, the bottom of the screen holds a single bar: the tabs, or the main
 * action of the page (buy, confirm). Product pages also start with their picture.
 */
export function useMobileChrome() {
  const route = useRoute()

  const isProductPage = computed(() => isProductPath(route.path))
  const isCheckout = computed(() => isCheckoutPath(route.path)
    || (route.path === '/connexion' && isCheckoutPath(route.query.redirect)))

  return {
    hasHeader: computed(() => !isProductPage.value),
    hasTabBar: computed(() => !isProductPage.value && !isCheckout.value)
  }
}
