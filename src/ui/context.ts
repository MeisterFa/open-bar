import { createContext, useContext, type CSSProperties } from 'react'
import { colorOf } from '../data.ts'
import { FONTS } from '../fonts.ts'
import { posterTones, readableOn } from '../logic/color.ts'
import { strings, type Strings } from '../i18n.ts'
import type { Cocktail, Lang, Theme } from '../types.ts'

export type Shared = { lang: Lang; t: Strings; theme: Theme; showRecipe: (id: string) => void }
export const Context = createContext<Shared>({ lang: 'en', t: strings.en, theme: undefined as never, showRecipe: () => {} })
export const useShared = () => useContext(Context)

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
const stack = (name: string) => `'${name}', ${FONTS[name]!.fallback}`

/** Everything a theme changes, as attributes for the element around the app. */
export function themeProps(theme: Theme) {
  const heading = FONTS[theme.fonts.heading]!, body = FONTS[theme.fonts.body]!
  const vars: Record<string, string | number> = {
    '--font-heading': stack(theme.fonts.heading), '--font-body': stack(theme.fonts.body),
    '--heading-weight': heading.weight, '--heading-scale': heading.scale, '--heading-line': heading.line ?? 1.08, '--bold': body.weight, '--body-scale': body.scale,
    '--card-scheme': readableOn(theme.colors.card) === '#ffffff' ? 'dark' : 'light',
  }
  for (const [key, value] of Object.entries(theme.colors)) vars[`--${kebab(key)}`] = value
  return { style: vars as CSSProperties, 'data-corners': theme.corners, 'data-glass': theme.glass, 'data-place': theme.picturePlace, 'data-cocktails': theme.cocktails }
}
/** Backdrop of a film poster: the drink's colour and one of three patterns, always the same for a cocktail. */
export function posterArt(c: Cocktail) {
  const pick = [...c.id].reduce((sum, x) => sum + x.charCodeAt(0), 0)
  const { field, light } = posterTones(colorOf(c), (pick % 5) * 7 - 14)
  return { style: { '--field': field, '--light': light } as CSSProperties, 'data-art': pick % 3 }
}
/** As an image, a picture can't run scripts or load anything. */
export const pictureUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`
export const headingFont = (theme: Theme): CSSProperties => ({ fontFamily: stack(theme.fonts.heading), fontWeight: FONTS[theme.fonts.heading]!.weight })
