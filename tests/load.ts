import { readdirSync, readFileSync } from 'node:fs'
import type { Cocktail, Ingredients } from '../src/types.ts'
const json = (f: string) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'))
export const ingredients: Ingredients = json('ingredients.json')
export const cocktails: Cocktail[] = readdirSync(new URL('../cocktails', import.meta.url)).map((f) => ({ id: f.replace('.json', ''), ...json('cocktails/' + f) }))
export const get = (id: string) => cocktails.find((c) => c.id === id)!
/** A made-up cocktail for tests. */
export const drink = (id: string, mix: Record<string, number>): Cocktail => ({
  id, name: id, glass: 'rocks', steps: { en: ['Mix.'] },
  ingredients: Object.entries(mix).map(([i, amount]) => ({ id: i, amount, unit: ingredients[i]!.unit })),
})
