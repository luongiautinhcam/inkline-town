/**
 * The page's light/dark choice: kept in the browser between visits under its
 * own key, never confused with a save or another preference, and a browser
 * that keeps nothing only forgets the choice.
 */
import assert from "node:assert/strict"
import { test } from "node:test"

import { keepTheme, storedTheme, THEME_KEY } from "../src/platform/theme.ts"

const storage = (blocked = false) => {
  const kept = new Map<string, string>()
  const guard = () => {
    if (blocked) throw new Error("storage is blocked")
  }
  return {
    getItem: (key: string) => (guard(), kept.get(key) ?? null),
    setItem: (key: string, value: string) => (guard(), void kept.set(key, value))
  }
}

test("the theme chosen is kept under its own key, and a browser that keeps nothing only forgets it", () => {
  const store = storage()
  assert.equal(THEME_KEY, "inkline-town/theme")
  assert.equal(storedTheme(store), null, "none chosen yet")
  assert.equal(keepTheme(store, "dark"), true)
  assert.equal(storedTheme(store), "dark")
  assert.equal(keepTheme(store, "light"), true)
  assert.equal(storedTheme(store), "light")
  assert.equal(store.getItem("inkline-town/language"), null, "the theme is not the language")
  const blocked = storage(true)
  assert.equal(keepTheme(blocked, "dark"), false, "the page is told the choice was not kept")
  assert.equal(storedTheme(blocked), null)
})

test("a value under the theme key that is not a theme is ignored", () => {
  const store = storage()
  store.setItem(THEME_KEY, "sepia")
  assert.equal(storedTheme(store), null)
})
