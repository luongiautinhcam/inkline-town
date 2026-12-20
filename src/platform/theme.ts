/**
 * The page's theme (light paper, or dark ink) as the mayor chose it, kept in
 * the browser between visits. Until one is chosen there is none, and the page
 * takes the system's own preference (`prefers-color-scheme`). A browser that
 * will not keep the choice still switches for this visit.
 */
export type Theme = "light" | "dark"

/** The storage key the page's own HTML reads before its stylesheets load (see `index.html`). */
export const THEME_KEY = "inkline-town/theme"

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark"

/** The theme chosen before, or `null`: none yet, or the browser's storage cannot be read. */
export const storedTheme = (store: Pick<Storage, "getItem">): Theme | null => {
  try {
    const value = store.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

/** Keeps the choice for the next visit; `false` when the browser would not keep it. */
export const keepTheme = (store: Pick<Storage, "setItem">, theme: Theme): boolean => {
  try {
    store.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}
