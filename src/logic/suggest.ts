import type { Alcohol, Cocktail, Ingredients } from '../types.ts'

export type Suggestion = { cocktail: Cocktail; /** Ingredient ids that would be new on the shopping list. */ extra: string[] }

const ids = (c: Cocktail) => c.ingredients.map((i) => i.id)

/** Share of ingredients two cocktails have in common, 0 to 1. */
export function similarity(a: Cocktail, b: Cocktail): number {
  const x = new Set(ids(a)), y = new Set(ids(b))
  const both = [...x].filter((id) => y.has(id)).length
  return both / (x.size + y.size - both)
}

const STRENGTH: Record<Alcohol, number> = { rum: 0.4, gin: 0.4, vodka: 0.4, agave: 0.4, whiskey: 0.4, brandy: 0.4, spirit: 0.4, liqueur: 0.25, wine: 0.14, beer: 0.05, bitters: 0.44 }
/** The kind of alcohol a drink is built on, or "none" for drinks without alcohol. */
export function mainSpirit(c: Cocktail, ingredients: Ingredients): Alcohol | 'none' {
  const parts = new Map<Alcohol, number>()
  for (const { id, amount } of c.ingredients) {
    const kind = ingredients[id]?.alcohol
    if (kind) parts.set(kind, (parts.get(kind) ?? 0) + amount * STRENGTH[kind])
  }
  return [...parts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'none'
}
export const isAlcoholFree = (c: Cocktail, ingredients: Ingredients) => mainSpirit(c, ingredients) === 'none'

/** The groups in the cocktail list, in the order the app shows them. */
export const KINDS = ['classic', 'none', 'gin', 'rum', 'whiskey', 'vodka', 'agave', 'brandy', 'liqueur', 'wine', 'beer', 'other'] as const
export type Kind = (typeof KINDS)[number]

/** Sorts drinks into groups by main alcohol. Classics are in their own group as well. */
export function groupByKind(list: Cocktail[], ingredients: Ingredients): Map<Kind, Cocktail[]> {
  const groups = new Map<Kind, Cocktail[]>(KINDS.map((k) => [k, []]))
  for (const c of list) {
    if (c.classic) groups.get('classic')!.push(c)
    const main = mainSpirit(c, ingredients)
    groups.get(main === 'spirit' || main === 'bitters' ? 'other' : main)!.push(c)
  }
  return new Map([...groups].filter(([, g]) => g.length))
}

/** Well-known drinks first, lemonades and plain juice mixes last. */
export const standing = (c: Cocktail) => Number(c.classic ?? false) - Number(c.soft ?? false)

const NEAR_COPY = 0.8

export function suggest(picked: Cocktail[], all: Cocktail[], ingredients: Ingredients, limit = 3): { fits: Suggestion[]; different: Suggestion[] } {
  if (!picked.length) return { fits: [], different: [] }
  const have = new Set(picked.flatMap(ids))
  const spirits = new Set(picked.map((c) => mainSpirit(c, ingredients)))
  const options = all
    .filter((c) => !picked.some((p) => p.id === c.id))
    .map((cocktail) => ({
      cocktail,
      extra: ids(cocktail).filter((id) => !have.has(id)),
      like: Math.max(...picked.map((p) => similarity(p, cocktail))),
    }))
  // Fewest new bottles first, small things like a lemon slice count less.
  // A near-copy of something already picked ranks as if it needed one more bottle.
  const rank = (o: (typeof options)[number]) => o.extra.reduce((sum, id) => sum + (ingredients[id]?.pack ? 1 : 0.3), 0) + (o.like >= NEAR_COPY ? 1 : 0)
  const known = (o: (typeof options)[number]) => standing(o.cocktail)
  const sorted = options.sort((a, b) => rank(a) - rank(b) || known(b) - known(a) || a.like - b.like || a.cocktail.name.localeCompare(b.cocktail.name))
  const plain = ({ cocktail, extra }: (typeof options)[number]): Suggestion => ({ cocktail, extra })
  const isNewStyle = (o: (typeof options)[number]) => !spirits.has(mainSpirit(o.cocktail, ingredients))
  const fits = sorted.filter((o) => o.extra.length < o.cocktail.ingredients.length && (!isNewStyle(o) || o.extra.length === 0)).slice(0, limit)
  // For a new style, a well-known drink is worth one more bottle.
  const different = sorted.filter((o) => isNewStyle(o) && !fits.includes(o)).sort((a, b) => rank(a) - known(a) - rank(b) + known(b)).slice(0, limit)
  return { fits: fits.map(plain), different: different.map(plain) }
}
