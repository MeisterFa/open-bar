import { describe, expect, it } from 'vitest'
import { groupByKind } from '../src/logic/suggest.ts'
import { cocktails, ingredients } from './load.ts'

/** The files themselves are checked by "npm run check". These tests look at the collection as a whole. */
describe('the cocktail collection', () => {
  it('has no two cocktails with the same name', () => {
    const names = cocktails.map((c) => c.name.toLowerCase())
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })
  it('uses every ingredient at least once', () => {
    const used = new Set(cocktails.flatMap((c) => c.ingredients.map((i) => i.id)))
    expect(Object.keys(ingredients).filter((id) => !used.has(id))).toEqual([])
  })
  it('has steps in both languages with the same number of steps, unless one language is missing', () => {
    expect(cocktails.filter((c) => c.steps.en && c.steps.de && c.steps.en.length !== c.steps.de.length).map((c) => c.id)).toEqual([])
  })
  it('puts every cocktail on a shelf', () => {
    const groups = groupByKind(cocktails, ingredients)
    groups.delete('classic')
    expect([...groups.values()].reduce((sum, g) => sum + g.length, 0)).toBe(cocktails.length)
  })
})
