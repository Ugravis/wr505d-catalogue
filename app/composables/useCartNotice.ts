/** Message about the cart shown and announced site-wide, so it survives navigation. */
export function useCartNotice() {
  const message = useState<string | null>('cart-notice', () => null)

  function notify(text: string | null) {
    message.value = text
  }

  function dismiss() {
    message.value = null
  }

  return { message: readonly(message), notify, dismiss }
}
