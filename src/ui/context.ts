import { createContext, useContext, type CSSProperties } from 'react'
import { colorOf } from '../data.ts'
import { FONTS } from '../fonts.ts'
import { posterTones, readableOn } from '../logic/color.ts'
import { strings, type Strings } from '../i18n.ts'
import type { Cocktail, Lang, Theme } from '../types.ts'
import { decorOf } from './decor.ts'

export type Shared = { lang: Lang; t: Strings; theme: Theme; showRecipe: (id: string) => void }
export const Context = createContext<Shared>({ lang: 'en', t: strings.en, theme: undefined as never, showRecipe: () => {} })
export const useShared = () => useContext(Context)

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
const stack = (name: string) => `'${name}', ${FONTS[name]!.fallback}`

/** Everything a theme changes, as attributes for the element around the app. */
export function themeProps(theme: Theme) {
  const heading = FONTS[theme.fonts.heading]!, body = FONTS[theme.fonts.body]!
  const decor = decorOf(theme)
  const figures = (what: string, use: 'heading' | 'body') => { const font = use === 'body' ? body : heading; return { [`--${what}-font`]: stack(theme.fonts[use]), [`--${what}-weight`]: font.weight, [`--${what}-scale`]: font.scale } }
  const vars: Record<string, string | number> = {
    ...decor.vars,
    '--font-heading': stack(theme.fonts.heading), '--font-body': stack(theme.fonts.body),
    '--heading-weight': heading.weight, '--heading-scale': heading.scale, '--heading-line': heading.line ?? 1.08, '--bold': body.weight, '--body-scale': body.scale,
    ...figures('amount', heading.plain ? 'body' : 'heading'), ...figures('total', heading.plain === 'all' ? 'body' : 'heading'),
    '--card-scheme': readableOn(theme.colors.card) === '#ffffff' ? 'dark' : 'light',
  }
  for (const [key, value] of Object.entries(theme.colors)) vars[`--${kebab(key)}`] = value
  return { style: vars as CSSProperties, 'data-corners': theme.corners, 'data-glass': theme.glass, 'data-place': theme.picturePlace, 'data-cocktails': theme.cocktails, 'data-edge': theme.edge, 'data-way': decor.way }
}
/** Backdrop of a film poster: the drink's colour and one of three patterns, always the same for a cocktail. */
export function posterArt(c: Cocktail) {
  const pick = [...c.id].reduce((sum, x) => sum + x.charCodeAt(0), 0)
  const { field, light } = posterTones(colorOf(c), (pick % 5) * 7 - 14)
  return { style: { ...tint(c), '--field': field, '--light': light } as CSSProperties, 'data-art': pick % 3 }
}
/** The drink's own colour, for the light behind its glass. */
export const tint = (c: Cocktail) => ({ '--drink': colorOf(c) }) as CSSProperties
/** As an image, a picture can't run scripts or load anything. */
export function pictureUrl(svg: string): string {
  let url = urls.get(svg)
  if (!url) urls.set(svg, (url = `data:image/svg+xml,${encodeURIComponent(svg)}`))
  return url
}
const urls = new Map<string, string>()
export function headingFont(theme: Theme): CSSProperties {
  const font = FONTS[theme.fonts.heading]!
  return { fontFamily: stack(theme.fonts.heading), fontWeight: font.weight, fontSize: 23 * font.scale }
}
