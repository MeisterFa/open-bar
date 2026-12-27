import { describe, expect, it } from 'vitest'
import { emptyParty, fileName, fromCode, fromFile, readParty, toCode, toFile, type Known } from '../src/logic/party.ts'
import { groupByKind, isAlcoholFree, mainSpirit, suggest, standing } from '../src/logic/suggest.ts'
import { checkCocktail, checkIngredients, checkPicture, checkTheme } from '../src/logic/validate.ts'
import { drink, get, ingredients } from './load.ts'

describe('suggest', () => {
  const mojito = drink('mojito', { 'white-rum': 50, 'lime-juice': 30, 'sugar-syrup': 20, 'soda-water': 100 })
  const daiquiri = drink('daiquiri', { 'white-rum': 60, 'lime-juice': 30, 'sugar-syrup': 20 })
  const copy = drink('copy', { 'white-rum': 40, 'lime-juice': 30, 'sugar-syrup': 20, 'soda-water': 120 })
  const colada = drink('colada', { 'white-rum': 60, 'pineapple-juice': 100 })
  const collins = drink('collins', { gin: 50, 'lemon-juice': 30, 'sugar-syrup': 20, 'soda-water': 100 })
  const negroni = drink('negroni', { gin: 30, campari: 30, 'red-vermouth': 30 })
  const lemonade = drink('lemonade', { 'lime-juice': 40, 'sugar-syrup': 30, 'soda-water': 200 })
  const all = [negroni, collins, colada, copy, daiquiri, lemonade, mojito]
  it('puts the fewest new things first and near-copies lower', () => {
    const { fits } = suggest([mojito], all, ingredients)
    expect(fits.map((s) => s.cocktail.id)).toEqual(['daiquiri', 'lemonade', 'colada'])
    expect(fits[2]!.extra).toEqual(['pineapple-juice'])
  })
  it('groups drinks by main alcohol and puts classics in a group of their own', () => {
    const sizes = (list: typeof all) => [...groupByKind(list, ingredients)].map(([kind, g]) => [kind, g.length])
    expect(sizes([...all, drink('raki', { ouzo: 40 })])).toEqual([['none', 1], ['gin', 2], ['rum', 4], ['other', 1]])
    expect(sizes([{ ...mojito, classic: true }, daiquiri])).toEqual([['classic', 1], ['rum', 2]])
  })
  it('prefers bottles you already buy over new ones, and small things over bottles', () => {
    const garnished = drink('garnished', { 'white-rum': 60, 'lime-juice': 30, 'orange-slice': 1, 'mint-leaf': 4 })
    const bottle = drink('bottle', { 'white-rum': 60, 'lime-juice': 30, campari: 30 })
    expect(suggest([mojito], [mojito, bottle, garnished], ingredients).fits.map((s) => s.cocktail.id)).toEqual(['garnished', 'bottle'])
  })
  it('offers a new main spirit as something different', () => {
    const { different } = suggest([mojito], all, ingredients)
    expect(different.map((s) => s.cocktail.id)).toEqual(['collins', 'negroni'])
    const famous = { ...drink('famous', { cognac: 50, 'lime-juice': 20, 'orange-slice': 1 }), classic: true }
    const unknown = drink('unknown', { vodka: 50, 'lime-juice': 20 })
    expect(suggest([mojito], [mojito, unknown, famous], ingredients).different.map((s) => s.cocktail.id)).toEqual(['famous', 'unknown'])
    expect(suggest([], all, ingredients)).toEqual({ fits: [], different: [] })
  })
  it('puts classics first and lemonades last', () => {
    const juice = { ...drink('juice', { 'orange-juice': 100, 'lime-juice': 20 }), soft: true }
    const sour = drink('sour', { 'grapefruit-juice': 60, 'lime-juice': 20 })
    expect([juice, sour, { ...daiquiri, classic: true }].sort((a, b) => standing(b) - standing(a)).map((c) => c.id)).toEqual(['daiquiri', 'sour', 'juice'])
    expect(suggest([mojito], [mojito, juice, sour], ingredients).different.map((s) => s.cocktail.id)).toEqual(['sour', 'juice'])
  })
  it('knows the main spirit and drinks without alcohol', () => {
    expect(mainSpirit(collins, ingredients)).toBe('gin')
    expect(mainSpirit(drink('fizz', { cognac: 10, champagne: 90, 'orange-bitters': 1 }), ingredients)).toBe('wine')
    expect(isAlcoholFree(drink('dash', { 'soda-water': 200, 'orange-bitters': 1 }), ingredients)).toBe(false)
    expect(isAlcoholFree(lemonade, ingredients)).toBe(true)
    expect(isAlcoholFree(get('mojito'), ingredients)).toBe(false)
  })
})

describe('party files and links', () => {
  const known: Known = { cocktails: new Set(['mojito', 'daiquiri']), ingredients: new Set(['gin']), themes: new Set(['layers', 'riviera']) }
  const party = { ...emptyParty(), name: 'Lenas Geburtstag 🎉 Jürgen', date: '2027-06-12', theme: 'riviera', total: 80, picks: [{ id: 'mojito', fixed: null }, { id: 'daiquiri', fixed: 25 }], bought: ['gin'] }
  it('survive a round trip', () => {
    expect(fromFile(toFile(party), known)!.party).toEqual(party)
    expect(fromCode(toCode(party), known)!.party).toEqual({ ...party, bought: [] })
    expect(toCode(party)).toMatch(/^[\w-]+$/)
  })
  it('report cocktails and themes this app does not have', () => {
    const got = readParty({ ...party, theme: 'gone', picks: [...party.picks, { id: 'zombie', fixed: null }] }, known)!
    expect(got.missing).toEqual(['zombie'])
    expect(got.themeLost).toBe(true)
    expect(got.party.theme).toBe('layers')
  })
  it('ignore broken or hostile content', () => {
    for (const bad of ['', '{}', 'null', '[1]', '{"app":"other","party":{"picks":[]}}']) expect(fromFile(bad, known)).toBeNull()
    for (const bad of ['', '%%%', 'aGVsbG8']) expect(fromCode(bad, known)).toBeNull()
    const got = readParty({ name: 5, date: 'soon', total: -3, picks: [{ id: 'mojito', fixed: 1.5 }, { id: 'mojito' }, 7], bought: ['<b>'], theme: '__proto__', customTheme: { picture: '<svg onload=x>' } }, known)!
    expect(got.party).toEqual({ ...emptyParty(), picks: [{ id: 'mojito', fixed: null }] })
  })
  it('make safe file names', () => {
    expect(fileName("Lena's Größte Party!")).toBe('lenas-groesste-party')
    expect(fileName('🎉')).toBe('party')
  })
})

describe('data checks', () => {
  it('explain mistakes in a cocktail', () => {
    const problems = checkCocktail({ name: 'X', glass: 'bucket', ingredients: [{ id: 'rumm', amount: 5, unit: 'ml' }, { id: 'gin', amount: 5, unit: 'g' }], steps: {} }, ingredients).join('\n')
    expect(problems).toContain('"glass" must be one of')
    expect(problems).toContain('"rumm" is not in ingredients.json')
    expect(problems).toContain('must use the unit "ml"')
    expect(problems).toContain('at least one language')
  })
  it('accept drinks from the web only with a proper address, and liquids without a bottle', () => {
    const base = { name: 'X', glass: 'shot', ingredients: [{ id: 'gin', amount: 5, unit: 'ml' }], steps: { en: ['Pour.'] } }
    expect(checkCocktail({ ...base, classic: true, source: 'https://example.org/x' }, ingredients)).toEqual([])
    expect(checkCocktail({ ...base, soft: true }, ingredients)).toEqual([])
    expect(checkCocktail({ ...base, soft: 'yes' }, ingredients).join()).toContain('"soft" must be')
    expect(checkCocktail({ ...base, source: 'javascript:alert(1)' }, ingredients).join()).toContain('"source" must be')
    const water = { name: { en: 'W', de: 'W' }, unit: 'ml', color: '#ffffff' }
    expect(checkIngredients({ w: { ...water, pack: 0 } })).toEqual([])
    expect(checkIngredients({ w: water }).join()).toContain('"pack"')
    expect(checkIngredients({ w: { ...water, pack: 700, alcohol: true } }).join()).toContain('"alcohol" must be one of')
  })
  it('catch double ingredients', () => {
    expect(checkIngredients({ rum: ingredients['white-rum'], 'white-rum': ingredients['white-rum'] }).join()).toContain('same name')
  })
  it('reject unsafe pictures', () => {
    const svg = (inner: string, attr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" ${attr}>${inner}</svg>`
    expect(checkPicture(svg('<defs><linearGradient id="a"/></defs><path fill="url(#a)" d="M0 0"/>'))).toEqual([])
    for (const bad of [svg('<script>1</script>'), svg('', 'onload="x()"'), svg('<image href="https://x.y/z.png"/>'), svg('<path fill="url(https://x.y)"/>'), svg('<foreignObject/>'), svg('<rect style="background:url(//x)"/>')]) expect(checkPicture(bad).length).toBeGreaterThan(0)
  })
  it('reject a theme that is hard to read', () => {
    expect(checkTheme({ colors: { page: '#ffffff', pageText: '#eeeeee' } }).join()).toContain('hard to read')
  })
})
