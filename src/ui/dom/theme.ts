/**
 * The page's light/dark toggle: applies the theme to the document (its
 * `data-theme`, `color-scheme`, and `theme-color` meta), keeps the choice in
 * `localStorage`, follows the system preference until one is chosen, stays
 * in step across tabs through `storage`, and repaints every toggle button on
 * the page (the system bar's and the founding screen's).
 *
 * `onChange` tells the page what a theme means outside the DOM: the 3D
 * scene's paper and ink.
 */
import type { Catalog } from "../../i18n/index.ts"
import { keepTheme, storedTheme, THEME_KEY, type Theme } from "../../platform/theme.ts"
import { iconEl } from "./kit/icons.ts"

/** The paper the page and the 3D world stand on, kept in step with `--bg` and `--well`. */
const PAPER: Readonly<Record<Theme, string>> = { light: "#f0f2ec", dark: "#15140f" }

export interface ThemePage {
  readonly current: () => Theme
  readonly dark: () => boolean
  readonly toggle: () => void
  /** A button that switches the theme, labelled in the page's language and kept in step with all the others. */
  readonly button: () => HTMLButtonElement
  /** Calls `listen` whenever the theme changes; returns a way to stop. */
  readonly listen: (listen: (dark: boolean) => void) => () => void
}

export const createTheme = (
  t: Catalog,
  storage: Pick<Storage, "getItem" | "setItem">,
  system: MediaQueryList,
  onChange: (dark: boolean) => void
): ThemePage => {
  const said = t.page.system.theme
  const fromSystem = (): Theme => (system.matches ? "dark" : "light")
  let chosen: Theme | null = storedTheme(storage)
  let theme: Theme = chosen ?? fromSystem()
  const buttons = new Set<HTMLButtonElement>()
  const listeners = new Set<(dark: boolean) => void>()

  const paint = (button: HTMLButtonElement) => {
    const dark = theme === "dark"
    const action = dark ? said.toLight : said.toDark
    button.title = action
    button.setAttribute("aria-label", action)
    button.setAttribute("aria-pressed", dark ? "true" : "false")
    button.dataset.theme = theme
    button.replaceChildren(iconEl(dark ? "sun" : "moon", 16), document.createTextNode(said.label))
  }

  const announce = () => {
    const dark = theme === "dark"
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PAPER[theme])
    for (const button of buttons) paint(button)
    onChange(dark)
    for (const listen of listeners) listen(dark)
  }

  const set = (next: Theme) => {
    if (next === theme) return
    theme = next
    announce()
  }

  // The HTML put the theme on before the page painted; say it once more so the
  // buttons, the scene, and the meta agree, even if the page's script could not run.
  announce()

  // Until a theme is chosen, follow the system when it changes (for instance at sunset).
  system.addEventListener("change", () => {
    if (chosen === null) set(fromSystem())
  })
  // Another tab chose a theme (or forgot it): follow along without a reload.
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== THEME_KEY) return
    chosen = storedTheme(storage)
    set(chosen ?? fromSystem())
  })

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    chosen = next
    keepTheme(storage, next)
    set(next)
  }

  return {
    current: () => theme,
    dark: () => theme === "dark",
    toggle,
    button: () => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "theme-button"
      button.onclick = toggle
      buttons.add(button)
      paint(button)
      return button
    },
    listen: (listen) => {
      listeners.add(listen)
      return () => listeners.delete(listen)
    }
  }
}
