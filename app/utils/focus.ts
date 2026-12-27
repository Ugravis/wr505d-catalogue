export const MAIN_CONTENT_ID = 'contenu'

/** Moves the focus to an element, e.g. when the focused control is about to disappear. */
export function focusById(id: string, options?: FocusOptions): void {
  document.getElementById(id)?.focus(options)
}

export function focusMainContent(options?: FocusOptions): void {
  focusById(MAIN_CONTENT_ID, options)
}
