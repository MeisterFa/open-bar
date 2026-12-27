import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { emptyParty, fromCode, fromFile, toCode, toFile } from '../src/logic/party.ts'
import { checkPicture, checkTheme } from '../src/logic/validate.ts'

const file = (name: string) => readFileSync(new URL('../themes/' + name, import.meta.url), 'utf8')

describe('themes', () => {
  it('are all valid', () => {
    for (const name of readdirSync(new URL('../themes', import.meta.url))) expect(checkTheme(JSON.parse(file(name))), name).toEqual([])
  })
  it('travel in a party file, but not in a link', () => {
    const known = { cocktails: new Set(['mojito']), themes: new Set(['layers']), ingredients: new Set(['ice']) }
    const customTheme = { ...JSON.parse(file('zine.json')), id: 'custom' }
    const party = { ...emptyParty(), theme: 'custom', customTheme }
    expect(fromFile(toFile(party), known)!.party.customTheme).toEqual(customTheme)
    const link = fromCode(toCode(party), known)!
    expect([link.party.theme, link.themeLost]).toEqual(['layers', true])
    const unsafe = toFile({ ...party, customTheme: { ...customTheme, picture: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><script/></svg>' } })
    expect(fromFile(unsafe, known)!.party.customTheme).toBeUndefined()
  })
  it('list what is wrong', () => {
    expect(checkPicture('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0" fill="red" fill="blue"/></svg>').length).toBe(1)
    expect(checkTheme({ name: 'x' }).length).toBeGreaterThan(3)
  })
})
