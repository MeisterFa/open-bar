import type { Cocktail, Ingredient, Ingredients } from '../types.ts'

/** The app may move a cocktail by up to this share away from an even split. */
const FLEX = 0.2
/** Plans within half a pack of the best one count as equally good; the most even of them wins. */
const NEAR_BEST = 0.5
/** Below this share of spare liquid, the shopping list shows a warning. */
export const TIGHT = 0.03
const MAX_EXACT = 60_000
const EPS = 1e-6

export type PlanInput = { cocktail: Cocktail; fixed: number | null }
export type Plan = { counts: number[]; total: number; /** The fixed numbers did not fit into the wanted total. */ raised: boolean }

type Problem = { base: number[]; use: number[][]; pack: number[]; lo: number; hi: number; mean: number; sum: number; n: number }
type Candidate = { counts: number[]; waste: number; spread: number }

/** Leftovers counted in packs: 0.5 is half a bottle, whatever its size. */
const packWaste = (need: number, pack: number) => (need <= EPS ? 0 : Math.ceil(need / pack - EPS) - need / pack)

function evaluate(p: Problem, counts: number[]): Candidate {
  let waste = 0
  for (let j = 0; j < p.pack.length; j++) {
    let need = p.base[j]!
    const use = p.use[j]!
    for (let i = 0; i < p.n; i++) need += use[i]! * counts[i]!
    waste += packWaste(need, p.pack[j]!)
  }
  let spread = 0
  for (const c of counts) spread += (c - p.mean) ** 2
  return { counts, waste, spread }
}

function choose(all: Candidate[]): Candidate {
  let least = Infinity
  for (const c of all) if (c.waste < least) least = c.waste
  let best: Candidate | undefined
  for (const c of all) {
    if (c.waste > least + NEAR_BEST + EPS) continue
    if (!best || c.spread < best.spread - EPS || (Math.abs(c.spread - best.spread) <= EPS && c.waste < best.waste - EPS)) best = c
  }
  return best!
}

/** Looks at every allowed split. */
export function solveExact(p: Problem): number[] {
  const all: Candidate[] = []
  const counts = new Array<number>(p.n).fill(0)
  const walk = (i: number, rest: number) => {
    if (i === p.n - 1) {
      if (rest >= p.lo && rest <= p.hi) { counts[i] = rest; all.push(evaluate(p, [...counts])) }
      return
    }
    const later = p.n - 1 - i
    for (let c = Math.max(p.lo, rest - later * p.hi); c <= Math.min(p.hi, rest - later * p.lo); c++) { counts[i] = c; walk(i + 1, rest - c) }
  }
  walk(0, p.sum)
  return choose(all).counts
}

/** For many cocktails: starts from even splits and moves drinks between cocktails while that helps. */
export function solveSearch(p: Problem): number[] {
  let seed = 7
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
  const seen: Candidate[] = []
  const moves = (from: Candidate, better: (next: Candidate, best: Candidate) => boolean) => {
    let best = from
    for (let i = 0; i < p.n; i++) for (let j = 0; j < p.n; j++) if (i !== j) for (const step of [1, 2, 3, 5]) {
      if (from.counts[i]! - step < p.lo || from.counts[j]! + step > p.hi) continue
      const counts = [...from.counts]
      counts[i]! -= step
      counts[j]! += step
      const next = evaluate(p, counts)
      if (better(next, best)) best = next
    }
    return best
  }
  const low = Math.floor(p.mean)
  const extra = p.sum - low * p.n
  for (let start = 0; start < 10; start++) {
    const order = Array.from({ length: p.n }, (_, i) => [start ? random() : i, i] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])
    const counts = new Array<number>(p.n).fill(low)
    order.slice(0, extra).forEach((i) => { counts[i]! += 1 })
    if (start) for (let k = 0; k < p.n; k++) {
      const i = Math.floor(random() * p.n), j = Math.floor(random() * p.n)
      if (i !== j && counts[i]! > p.lo && counts[j]! < p.hi) { counts[i]! -= 1; counts[j]! += 1 }
    }
    let now = evaluate(p, counts)
    seen.push(now)
    for (let guard = 0; guard < 60; guard++) {
      const next = moves(now, (a, b) => a.waste < b.waste - EPS)
      if (next === now) break
      seen.push((now = next))
    }
  }
  const limit = Math.min(...seen.map((c) => c.waste)) + NEAR_BEST + EPS
  let now = choose(seen)
  for (let guard = 0; guard < 200; guard++) {
    const next = moves(now, (a, b) => a.waste <= limit && a.spread < b.spread - EPS)
    if (next === now) break
    now = next
  }
  return now.counts
}

export function makeProblem(inputs: PlanInput[], ingredients: Ingredients, sum: number): Problem {
  const free = inputs.filter((x) => x.fixed === null)
  const liquids = [...new Set(inputs.flatMap((x) => x.cocktail.ingredients.map((i) => i.id)))].filter((id) => ingredients[id]?.pack)
  const amount = (c: Cocktail, id: string) => c.ingredients.find((i) => i.id === id)?.amount ?? 0
  const mean = sum / free.length
  return {
    base: liquids.map((id) => inputs.reduce((s, x) => s + (x.fixed ?? 0) * amount(x.cocktail, id), 0)),
    use: liquids.map((id) => free.map((x) => amount(x.cocktail, id))),
    pack: liquids.map((id) => ingredients[id]!.pack!),
    lo: Math.min(Math.floor(mean), Math.ceil(mean * (1 - FLEX) - EPS)),
    hi: Math.max(Math.ceil(mean), Math.floor(mean * (1 + FLEX) + EPS)),
    mean, sum, n: free.length,
  }
}

/** Decides how many of each cocktail to plan. Fixed numbers are never touched. */
export function planCounts(inputs: PlanInput[], ingredients: Ingredients, wanted: number): Plan {
  const fixedSum = inputs.reduce((s, x) => s + (x.fixed ?? 0), 0)
  const free = inputs.filter((x) => x.fixed === null).length
  if (!free) return { counts: inputs.map((x) => x.fixed ?? 0), total: fixedSum, raised: false }
  const sum = Math.max(wanted - fixedSum, free)
  const problem = makeProblem(inputs, ingredients, sum)
  const options = (problem.hi - problem.lo + 1) ** (free - 1)
  const solved = options <= MAX_EXACT ? solveExact(problem) : solveSearch(problem)
  let k = 0
  return { counts: inputs.map((x) => x.fixed ?? solved[k++]!), total: fixedSum + sum, raised: wanted - fixedSum < free }
}

export type BuyItem = {
  id: string
  ingredient: Ingredient
  amount: number
  /** Only for liquids. */
  packs?: number
  spare?: number
  tight?: boolean
}

/** Adds up all recipes and rounds liquids up to full bottles. */
export function shoppingList(rows: { cocktail: Cocktail; count: number }[], ingredients: Ingredients): BuyItem[] {
  const need = new Map<string, number>()
  for (const { cocktail, count } of rows) for (const item of cocktail.ingredients) need.set(item.id, (need.get(item.id) ?? 0) + item.amount * count)
  const group = (i: Ingredient) => (i.pack ? (i.alcohol ? 0 : 1) : 2)
  return [...need]
    .filter(([id, amount]) => ingredients[id] && amount > EPS)
    .map(([id, amount]): BuyItem => {
      const ingredient = ingredients[id]!
      if (!ingredient.pack) return { id, ingredient, amount }
      const packs = Math.ceil(amount / ingredient.pack - EPS)
      const spare = Math.max(0, packs * ingredient.pack - amount)
      return { id, ingredient, amount, packs, spare, tight: spare / amount < TIGHT }
    })
    .sort((a, b) => group(a.ingredient) - group(b.ingredient) || b.amount - a.amount)
}
