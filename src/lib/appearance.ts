import type { Settings } from '../types'

/** Applies accent and theme as data attributes on <html>; CSS does the rest. */
export function applyAppearance({ accent, theme }: Pick<Settings, 'accent' | 'theme'>) {
  const root = document.documentElement
  root.dataset.accent = accent
  root.dataset.theme = theme
}
