import cocktailFiles from 'virtual:cocktails'
import ingredientsFile from '../ingredients.json'
import type { Known } from './logic/party.ts'
import { DEFAULT_THEME } from './logic/party.ts'
import { mix } from './logic/color.ts'
import { standing } from './logic/suggest.ts'
import type { Cocktail, Ingredients, Theme } from './types.ts'

const idOf = (path: string) => path.split('/').pop()!.replace('.json', '')
const load = <T extends { id: string }>(files: Record<string, unknown>): T[] => Object.entries(files).map(([path, data]) => ({ ...(data as Omit<T, 'id'>), id: idOf(path) }) as T)

export const ingredients = ingredientsFile as Ingredients
/** Every JSON file in these folders becomes part of the app when it is built. Well-known classics come first, lemonades and juice mixes last. */
export const cocktails = cocktailFiles.sort((a, b) => standing(b) - standing(a) || a.name.localeCompare(b.name))
export const themes = load<Theme>(import.meta.glob('../themes/*.json', { eager: true, import: 'default' })).sort((a, b) => Number(b.id === DEFAULT_THEME) - Number(a.id === DEFAULT_THEME) || a.name.en.localeCompare(b.name.en))

export const cocktailById = new Map(cocktails.map((c) => [c.id, c]))
export const themeById = new Map(themes.map((t) => [t.id, t]))
export const known: Known = { cocktails: new Set(cocktailById.keys()), ingredients: new Set(Object.keys(ingredients)), themes: new Set(themeById.keys()) }

const liquids = (c: Cocktail) => c.ingredients.filter((i) => i.unit === 'ml' && ingredients[i.id])
export const layersOf = (c: Cocktail) => liquids(c).map((i) => ({ id: i.id, amount: i.amount, color: ingredients[i.id]!.color }))
export const colorOf = (c: Cocktail) => c.color ?? mix(liquids(c).map((i) => ({ color: ingredients[i.id]!.color, weight: i.amount })))
/** Colour of the fruit on the rim. A slice in the recipe counts before juice. */
export const sliceOf = (c: Cocktail) => [...c.ingredients].sort((a, b) => Number(b.unit === 'piece') - Number(a.unit === 'piece')).map((i) => ingredients[i.id]?.slice).find(Boolean)

/** Small things on the rim: mint and basil as leaves, cherries and olives as they are. */
const GARNISH: Record<string, 'leaf' | 'cherry' | 'olive'> = { 'mint-leaf': 'leaf', 'basil-leaf': 'leaf', 'cocktail-cherry': 'cherry', cherry: 'cherry', olive: 'olive' }
export function garnishOf(c: Cocktail) {
  const id = c.ingredients.find((i) => Object.hasOwn(GARNISH, i.id))?.id
  return id ? { kind: GARNISH[id]!, color: ingredients[id]!.color } : undefined
}

export const repoUrl = __REPO__ ? `https://github.com/${__REPO__}` : ''
