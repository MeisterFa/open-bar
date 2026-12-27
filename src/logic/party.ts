import type { Party, Theme } from '../types.ts'
import { checkTheme } from './validate.ts'

export const DEFAULT_THEME = 'layers'
export const MAX_TOTAL = 2000
export const emptyParty = (): Party => ({ name: '', date: '', theme: DEFAULT_THEME, total: 60, picks: [], bought: [] })

export type Known = { cocktails: ReadonlySet<string>; ingredients: ReadonlySet<string>; themes: ReadonlySet<string> }
export type Loaded = { party: Party; /** Cocktails in the file that this app doesn't have. */ missing: string[]; themeLost: boolean }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const whole = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))

/** Reads a party from storage, a file or a link. Never trusts the content. Returns null if it is not a party. */
export function readParty(data: unknown, known: Known): Loaded | null {
  if (!isObj(data) || !Array.isArray(data.picks)) return null
  const party = emptyParty()
  if (typeof data.name === 'string') party.name = data.name.slice(0, 80)
  if (isDate(data.date)) party.date = data.date
  if (whole(data.total, 1, MAX_TOTAL)) party.total = data.total

  const missing: string[] = []
  for (const pick of data.picks.slice(0, 200) as unknown[]) {
    if (!isObj(pick) || typeof pick.id !== 'string') continue
    if (!known.cocktails.has(pick.id)) { missing.push(pick.id.slice(0, 60)); continue }
    if (party.picks.some((p) => p.id === pick.id)) continue
    party.picks.push({ id: pick.id, fixed: whole(pick.fixed, 1, MAX_TOTAL) ? pick.fixed : null })
  }
  if (Array.isArray(data.bought)) party.bought = [...new Set(data.bought)].filter((id): id is string => typeof id === 'string' && known.ingredients.has(id))

  let themeLost = false
  const custom = data.customTheme
  if (custom !== undefined && checkTheme(custom).length === 0) {
    party.customTheme = { ...(custom as Theme), id: 'custom' }
    party.theme = 'custom'
  }
  if (typeof data.theme === 'string' && known.themes.has(data.theme)) party.theme = data.theme
  else if (data.theme !== undefined && !party.customTheme) themeLost = true
  return { party, missing, themeLost }
}

const APP = 'cocktail-party-planner'
export const toFile = (party: Party) => JSON.stringify({ app: APP, version: 1, party }, null, 2)
export function fromFile(text: string, known: Known): Loaded | null {
  try {
    const data: unknown = JSON.parse(text)
    return isObj(data) && data.app === APP ? readParty(data.party, known) : null
  } catch {
    return null
  }
}

/** The party as text for a link. Ticked items stay private, and custom themes are too big for a link. */
export function toCode(party: Party): string {
  const short = { n: party.name, d: party.date, t: party.theme, a: party.total, c: party.picks.map((p) => (p.fixed === null ? p.id : [p.id, p.fixed])) }
  const bytes = new TextEncoder().encode(JSON.stringify(short))
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function fromCode(code: string, known: Known): Loaded | null {
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    const data: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))))
    if (!isObj(data) || !Array.isArray(data.c)) return null
    const picks = data.c.map((x: unknown) => (Array.isArray(x) ? { id: x[0], fixed: x[1] } : { id: x, fixed: null }))
    return readParty({ name: data.n, date: data.d, theme: data.t, total: data.a, picks }, known)
  } catch {
    return null
  }
}

/** A safe file name such as "lenas-birthday". */
export const fileName = (name: string, fallback = 'party') =>
  name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || fallback
