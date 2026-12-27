import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FONTS } from '../src/fonts.ts'
import { emptyParty, fromCode, fromFile, toCode, toFile } from '../src/logic/party.ts'
import { readTheme, themePrompt } from '../src/logic/prompt.ts'
import { checkTheme, COLOR_KEYS } from '../src/logic/validate.ts'

const file = (name: string) => readFileSync(new URL('../themes/' + name, import.meta.url), 'utf8')

describe('themes', () => {
  it('are all valid', () => {
    for (const name of readdirSync(new URL('../themes', import.meta.url))) expect(checkTheme(JSON.parse(file(name))), name).toEqual([])
  })
  it('have a prompt that names every colour and font', () => {
    const prompt = themePrompt('80s night')
    expect(prompt).toContain('80s night')
    for (const word of [...COLOR_KEYS, ...Object.keys(FONTS)]) expect(prompt).toContain(word)
  })
  it('can be read from an assistant answer with text around it', () => {
    const { theme, problems } = readTheme('Here you go!\n```json\n' + file('riviera.json') + '\n```\nEnjoy.')
    expect(problems).toEqual([])
    expect(theme!.id).toBe('custom')
  })
  it('repair short colours and a missing xmlns', () => {
    const data = JSON.parse(file('layers.json'))
    data.colors.page = '#fff'
    data.picture = "<svg viewBox='0 0 10 10'><path d='M0 0h9v9z'/></svg>"
    const { theme } = readTheme(JSON.stringify(data))
    expect(theme!.colors.page).toBe('#ffffff')
    expect(theme!.picture).toContain('xmlns')
  })
  it('travel in a party file, but not in a link', () => {
    const known = { cocktails: new Set(['mojito']), themes: new Set(['layers']), ingredients: new Set(['ice']) }
    const customTheme = readTheme(file('zine.json')).theme!
    const party = { ...emptyParty(), theme: 'custom', customTheme }
    expect(fromFile(toFile(party), known)!.party.customTheme).toEqual(customTheme)
    const link = fromCode(toCode(party), known)!
    expect([link.party.theme, link.themeLost]).toEqual(['layers', true])
    const unsafe = toFile({ ...party, customTheme: { ...customTheme, picture: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><script/></svg>' } })
    expect(fromFile(unsafe, known)!.party.customTheme).toBeUndefined()
  })
  it('say when there is no theme, or list what is wrong', () => {
    for (const text of ['', 'hello', '{', '[]', '{]}']) expect(readTheme(text).found).toBe(false)
    const { theme, problems } = readTheme('{"name":"x"}')
    expect(theme).toBeNull()
    expect(problems.length).toBeGreaterThan(3)
  })
})
