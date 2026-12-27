import { describe, expect, it } from 'vitest'
import { makeProblem, planCounts, shoppingList, solveExact, solveSearch, type PlanInput } from '../src/logic/plan.ts'
import { drink, ingredients } from './load.ts'

const free = (...c: ReturnType<typeof drink>[]): PlanInput[] => c.map((cocktail) => ({ cocktail, fixed: null }))
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0)
const waste = (inputs: PlanInput[], counts: number[]) =>
  shoppingList(inputs.map((x, i) => ({ cocktail: x.cocktail, count: counts[i]! })), ingredients).reduce((s, i) => s + (i.packs ? i.spare! / i.ingredient.pack! : 0), 0)

const pool = [
  drink('a', { 'white-rum': 50, 'lime-juice': 30, 'sugar-syrup': 20, 'soda-water': 100 }), drink('b', { 'white-rum': 60, 'lime-juice': 30, 'sugar-syrup': 20 }),
  drink('c', { gin: 50, 'lemon-juice': 30, 'sugar-syrup': 20, 'soda-water': 100 }), drink('d', { tequila: 50, 'triple-sec': 20, 'lime-juice': 20 }),
  drink('e', { vodka: 50, 'lime-juice': 15, 'ginger-beer': 120 }), drink('f', { gin: 30, campari: 30, 'red-vermouth': 30 }),
  drink('g', { bourbon: 50, 'lemon-juice': 30, 'sugar-syrup': 20 }), drink('h', { aperol: 60, prosecco: 90, 'soda-water': 30 }),
  drink('i', { vodka: 40, 'orange-juice': 40, 'cranberry-juice': 40 }), drink('j', { 'dark-rum': 60, 'lime-juice': 10, 'ginger-beer': 120 }),
]

describe('planCounts', () => {
  it('keeps the total and stays within 20 percent of an even split', () => {
    for (let total = 10; total <= 200; total += 7) for (let n = 2; n <= 5; n++) {
      const { counts, total: got } = planCounts(free(...pool.slice(0, n)), ingredients, total)
      expect(sum(counts)).toBe(total)
      expect(got).toBe(total)
      const mean = total / n
      for (const c of counts) {
        expect(c).toBeGreaterThanOrEqual(Math.min(Math.floor(mean), Math.ceil(mean * 0.8 - 1e-6)))
        expect(c).toBeLessThanOrEqual(Math.max(Math.ceil(mean), Math.floor(mean * 1.2 + 1e-6)))
      }
    }
  })
  it('never leaves more than an even split', () => {
    for (const total of [40, 60, 90, 120]) {
      const inputs = free(pool[0]!, pool[1]!, pool[2]!)
      expect(waste(inputs, planCounts(inputs, ingredients, total).counts)).toBeLessThanOrEqual(waste(inputs, [total / 3, total / 3, total / 3]) + 1e-6)
    }
  })
  it('picks the most even split among the near-best ones', () => {
    // Checked against a separate brute force over all splits.
    const inputs = free(pool[0]!, pool[1]!, pool[2]!)
    const all: { c: number[]; w: number; s: number }[] = []
    for (let a = 16; a <= 24; a++) for (let b = 16; b <= 24; b++) { const c = [a, b, 60 - a - b]; if (c[2]! >= 16 && c[2]! <= 24) all.push({ c, w: waste(inputs, c), s: c.reduce((x, y) => x + (y - 20) ** 2, 0) }) }
    const least = Math.min(...all.map((x) => x.w))
    const best = all.filter((x) => x.w <= least + 0.5 + 1e-6).sort((x, y) => x.s - y.s || x.w - y.w)[0]!
    const { counts } = planCounts(inputs, ingredients, 60)
    expect(sum(counts.map((x) => (x - 20) ** 2))).toBe(best.s)
    expect(waste(inputs, counts)).toBeCloseTo(best.w)
  })
  it('never touches fixed numbers', () => {
    const inputs: PlanInput[] = [{ cocktail: pool[0]!, fixed: 7 }, { cocktail: pool[1]!, fixed: null }, { cocktail: pool[2]!, fixed: null }]
    const { counts } = planCounts(inputs, ingredients, 60)
    expect(counts[0]).toBe(7)
    expect(sum(counts)).toBe(60)
  })
  it('uses the sum when everything is fixed, and raises a total that is too small', () => {
    expect(planCounts([{ cocktail: pool[0]!, fixed: 30 }, { cocktail: pool[1]!, fixed: 25 }], ingredients, 60)).toEqual({ counts: [30, 25], total: 55, raised: false })
    expect(planCounts([{ cocktail: pool[0]!, fixed: 50 }, { cocktail: pool[1]!, fixed: null }], ingredients, 40)).toEqual({ counts: [50, 1], total: 51, raised: true })
    expect(planCounts([], ingredients, 40)).toEqual({ counts: [], total: 0, raised: false })
  })
  it('finds nearly as good plans with the quick search as with the full one', () => {
    let gap = 0
    for (const total of [60, 75, 90, 105, 120, 140]) for (const set of [[0, 1, 2, 3, 4], [2, 5, 6, 7, 8], [1, 3, 5, 7, 9], [0, 4, 6, 8, 9]]) {
      const inputs = free(...set.map((i) => pool[i]!)), problem = makeProblem(inputs, ingredients, total)
      const quick = solveSearch(problem), full = solveExact(problem)
      expect(sum(quick)).toBe(total)
      gap = Math.max(gap, waste(inputs, quick) - waste(inputs, full))
    }
    expect(gap).toBeLessThan(1)
  })
  it('stays fast with many cocktails and big parties', () => {
    const start = performance.now()
    const { counts } = planCounts(free(...pool, ...pool.map((p) => ({ ...p, id: p.id + '2' }))), ingredients, 1500)
    expect(sum(counts)).toBe(1500)
    expect(performance.now() - start).toBeLessThan(1000)
  })
})

describe('shoppingList', () => {
  it('adds up, rounds up to full bottles and warns when nothing is spare', () => {
    const list = shoppingList([{ cocktail: drink('mojito', { 'white-rum': 50, 'lime-juice': 30, 'sugar-syrup': 20, 'soda-water': 100, 'mint-leaf': 8 }), count: 18 }, { cocktail: pool[1]!, count: 20 }, { cocktail: pool[2]!, count: 22 }], ingredients)
    const by = Object.fromEntries(list.map((i) => [i.id, i]))
    expect(by['white-rum']).toMatchObject({ amount: 2100, packs: 3, spare: 0, tight: true })
    expect(by['gin']).toMatchObject({ amount: 1100, packs: 2, spare: 300, tight: false })
    expect(by['lime-juice']).toMatchObject({ amount: 1140, packs: 2, spare: 860 })
    expect(by['mint-leaf']).toMatchObject({ amount: 144 })
    expect(by['mint-leaf']!.packs).toBeUndefined()
    expect(list[0]!.ingredient.alcohol).toBe('rum')
  })
  it('never buys less than needed', () => {
    for (let n = 1; n < 80; n++) for (const i of shoppingList([{ cocktail: pool[4]!, count: n }], ingredients)) expect(i.packs! * i.ingredient.pack!).toBeGreaterThanOrEqual(i.amount)
  })
})
