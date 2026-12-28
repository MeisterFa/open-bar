import { FONTS } from '../fonts.ts'
import { ALCOHOL, type Ingredients, type ThemeColors } from '../types.ts'
import { contrast, isHex } from './color.ts'

/** Each check returns a list of plain-language problems. An empty list means the data is fine. */
type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v: unknown, max = 200): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const oneOf = (list: readonly string[]) => list.map((x) => `"${x}"`).join(', ')
const unknownKeys = (o: Obj, known: readonly string[]) => Object.keys(o).filter((k) => !known.includes(k)).map((k) => `"${k}" is not a known field. Allowed: ${known.join(', ')}.`)

export const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const UNITS = ['ml', 'g', 'piece'] as const
export const GLASSES = ['highball', 'rocks', 'coupe', 'martini', 'wine', 'flute', 'mug', 'shot'] as const
export const CORNERS = ['square', 'soft', 'round', 'arch', 'pixel', 'slim'] as const
export const LAYOUTS = ['cards', 'rows', 'glasses', 'posters'] as const
export const GLASS_STYLES = ['layers', 'flat', 'line', 'print', 'pixel'] as const
export const PLACES = ['beside', 'above', 'below', 'behind', 'full'] as const
export const EDGES = ['none', 'wave', 'zigzag', 'steps', 'fans', 'film', 'grass', 'drips', 'snow', 'stripes', 'rope', 'glow'] as const
export const PATTERNS = ['none', 'bubbles', 'gingham', 'pixels', 'halftone', 'curtain', 'grid', 'tapa', 'planks', 'bats', 'fans', 'circles', 'flakes'] as const
export const COLOR_PAIRS: [keyof ThemeColors, keyof ThemeColors][] = [
  ['page', 'pageText'], ['hero', 'heroText'], ['shelf', 'shelfText'], ['card', 'cardText'],
  ['picked', 'pickedText'], ['button', 'buttonText'], ['numbers', 'numbersText'], ['list', 'listText'],
]
export const COLOR_KEYS = [...COLOR_PAIRS.flat(), 'outline'] as (keyof ThemeColors)[]
export const MAX_PICTURE = 80_000

function checkBothLanguages(value: unknown, field: string, max: number): string[] {
  if (!isObj(value)) return [`"${field}" needs an English and a German text: { "en": "…", "de": "…" }.`]
  return (['en', 'de'] as const).filter((l) => !isText(value[l], max)).map((l) => `"${field}.${l}" is missing, empty or longer than ${max} characters.`)
}

export function checkIngredients(data: unknown): string[] {
  if (!isObj(data)) return ['The ingredients file must be an object.']
  const problems: string[] = []
  const names = new Map<string, string>()
  for (const [id, item] of Object.entries(data)) {
    const say = (p: string) => problems.push(`${id}: ${p}`)
    if (!ID.test(id)) say('the id may only use small letters, numbers and dashes, like "white-rum".')
    if (!isObj(item)) { say('must be an object.'); continue }
    unknownKeys(item, ['name', 'one', 'unit', 'pack', 'alcohol', 'color', 'slice']).forEach(say)
    checkBothLanguages(item.name, 'name', 60).forEach(say)
    if (item.one !== undefined) checkBothLanguages(item.one, 'one', 60).forEach(say)
    if (isObj(item.name)) for (const l of ['en', 'de'] as const) {
      const key = `${l}:${String(item.name[l]).trim().toLowerCase()}`
      if (names.has(key)) say(`has the same name as "${names.get(key)}". Use that ingredient instead.`)
      else names.set(key, id)
    }
    if (!UNITS.includes(item.unit as never)) say(`"unit" must be one of ${oneOf(UNITS)}.`)
    if (item.unit === 'ml' && !(typeof item.pack === 'number' && (item.pack === 0 || (item.pack >= 10 && item.pack <= 20_000)))) say('liquids need a "pack" size in ml, like 700 for a 0.7 L bottle, or 0 if you don\'t buy it in bottles.')
    if (item.unit !== 'ml' && item.pack !== undefined) say('"pack" is only for liquids.')
    if (item.alcohol !== undefined && !ALCOHOL.includes(item.alcohol as never)) say(`"alcohol" must be one of ${oneOf(ALCOHOL)}. Leave it out if there is none.`)
    if (!isHex(item.color)) say('"color" must look like "#ffc531".')
    if (item.slice !== undefined && !isHex(item.slice)) say('"slice" must look like "#8fd05e".')
  }
  return problems
}

export function checkCocktail(data: unknown, ingredients: Ingredients): string[] {
  if (!isObj(data)) return ['The file must contain one cocktail as an object.']
  const problems = unknownKeys(data, ['name', 'glass', 'color', 'classic', 'soft', 'ingredients', 'steps', 'source'])
  if (!isText(data.name, 60)) problems.push('"name" is missing, empty or longer than 60 characters.')
  if (!GLASSES.includes(data.glass as never)) problems.push(`"glass" must be one of ${oneOf(GLASSES)}.`)
  if (data.color !== undefined && !isHex(data.color)) problems.push('"color" must look like "#a5dd7a".')

  if (data.classic !== undefined && typeof data.classic !== 'boolean') problems.push('"classic" must be true or false.')
  if (data.soft !== undefined && typeof data.soft !== 'boolean') problems.push('"soft" must be true or false.')
  if (data.source !== undefined && !(isText(data.source, 300) && /^https?:\/\/[^\s"<>]+$/.test(data.source))) problems.push('"source" must be a web address that starts with https://.')

  if (!Array.isArray(data.ingredients) || data.ingredients.length === 0) problems.push('"ingredients" needs at least one ingredient.')
  else {
    const seen = new Set<string>()
    data.ingredients.forEach((item: unknown, i) => {
      if (!isObj(item)) { problems.push(`Ingredient ${i + 1} must be an object with "id", "amount" and "unit".`); return }
      const id = String(item.id)
      const known = Object.hasOwn(ingredients, id) ? ingredients[id] : undefined
      problems.push(...unknownKeys(item, ['id', 'amount', 'unit']).map((p) => `Ingredient "${id}": ${p}`))
      if (!known) problems.push(`Ingredient "${id}" is not in ingredients.json. Check the spelling or add it there.`)
      else if (item.unit !== known.unit) problems.push(`Ingredient "${id}" must use the unit "${known.unit}", as in ingredients.json.`)
      if (!(typeof item.amount === 'number' && item.amount > 0 && item.amount <= 2000)) problems.push(`Ingredient "${id}" needs an "amount" between 0 and 2000 for one drink.`)
      if (seen.has(id)) problems.push(`Ingredient "${id}" is listed twice. Add the amounts together.`)
      seen.add(id)
    })
  }

  if (!isObj(data.steps)) problems.push('"steps" needs a list in at least one language: { "en": ["…"] }.')
  else {
    problems.push(...unknownKeys(data.steps, ['en', 'de']).map((p) => `steps: ${p}`))
    const lists = (['en', 'de'] as const).filter((l) => (data.steps as Obj)[l] !== undefined)
    if (!lists.length) problems.push('"steps" needs a list in at least one language, "en" or "de".')
    for (const l of lists) {
      const steps = data.steps[l]
      if (!Array.isArray(steps) || !steps.length || !steps.every((s) => isText(s, 300))) problems.push(`"steps.${l}" must be a list of texts, each up to 300 characters.`)
    }
  }
  return problems
}

/** Pictures are shown as images, so scripts never run. This also keeps them small and free of outside links. */
export function checkPicture(svg: unknown): string[] {
  if (svg === '') return []
  if (typeof svg !== 'string') return ['"picture" must be SVG text, or "" for no picture.']
  const problems: string[] = []
  if (!/^\s*<svg[\s>]/i.test(svg) || !/<\/svg>\s*$/i.test(svg)) problems.push('"picture" must start with <svg and end with </svg>.')
  if (!/<svg[^>]*\sviewBox\s*=/i.test(svg)) problems.push('"picture" needs a viewBox on the <svg> tag.')
  if (!/<svg[^>]*\sxmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(svg)) problems.push('"picture" needs xmlns="http://www.w3.org/2000/svg" on the <svg> tag.')
  if (svg.length > MAX_PICTURE) problems.push(`"picture" is too big. Keep it under ${MAX_PICTURE / 1000} KB.`)
  const tag = /<\s*(script|foreignObject|iframe|object|embed|image|use|a|audio|video|style|animate\w*|set)\b/i.exec(svg)
  if (tag) problems.push(`"picture" may not contain <${tag[1]}>.`)
  const twice = svg.match(/<[a-z][^>]*>/gi)?.find((t) => { const names = [...t.matchAll(/\s([\w:-]+)\s*=/g)].map((m) => m[1]); return new Set(names).size < names.length })
  if (twice) problems.push(`"picture" has the same attribute twice in one tag, so browsers can't show it: ${twice.slice(0, 80)}`)
  if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(svg)) problems.push('"picture" may not contain DOCTYPE, ENTITY or stylesheet lines.')
  if (/\son\w+\s*=/i.test(svg)) problems.push('"picture" may not contain event handlers such as onclick.')
  if (/(?:href|src)\s*=/i.test(svg) || /url\(\s*["']?(?!#)/i.test(svg) || /javascript:/i.test(svg)) problems.push('"picture" may not link to anything outside itself.')
  return problems
}

export function checkTheme(data: unknown): string[] {
  if (!isObj(data)) return ['The theme must be one JSON object.']
  const problems = unknownKeys(data, ['id', 'name', 'occasion', 'colors', 'fonts', 'corners', 'cocktails', 'glass', 'picturePlace', 'edge', 'pattern', 'picture'])
  if (data.id !== undefined && !(typeof data.id === 'string' && data.id.length <= 40 && ID.test(data.id))) problems.push('"id" may only use small letters, numbers and dashes.')
  problems.push(...checkBothLanguages(data.name, 'name', 30), ...checkBothLanguages(data.occasion, 'occasion', 40))

  if (!isObj(data.colors)) problems.push('"colors" is missing.')
  else {
    const colors = data.colors
    problems.push(...unknownKeys(colors, COLOR_KEYS).map((p) => `colors: ${p}`))
    for (const key of COLOR_KEYS) if (!isHex(colors[key])) problems.push(`"colors.${key}" must look like "#ffc531".`)
    for (const [back, text] of COLOR_PAIRS) {
      const a = colors[back], b = colors[text]
      if (isHex(a) && isHex(b) && contrast(a, b) < 4.5) problems.push(`"${text}" is hard to read on "${back}" (contrast ${contrast(a, b).toFixed(1)}, needs 4.5). Make one lighter or darker.`)
    }
  }
  if (!isObj(data.fonts)) problems.push('"fonts" needs "heading" and "body".')
  else for (const use of ['heading', 'body'] as const) {
    const name = data.fonts[use]
    if (typeof name !== 'string' || !Object.hasOwn(FONTS, name)) problems.push(`"fonts.${use}" must be one of ${oneOf(Object.keys(FONTS))}.`)
    else if (use === 'body' && FONTS[name]!.use === 'heading') problems.push(`"${name}" is only readable in headings. Pick another "fonts.body".`)
  }
  const choices = { corners: CORNERS, cocktails: LAYOUTS, glass: GLASS_STYLES, picturePlace: PLACES } as const
  for (const [key, list] of Object.entries(choices)) if (!(list as readonly unknown[]).includes(data[key])) problems.push(`"${key}" must be one of ${oneOf(list)}.`)
  for (const [key, list] of Object.entries({ edge: EDGES, pattern: PATTERNS })) if (data[key] !== undefined && !(list as readonly unknown[]).includes(data[key])) problems.push(`"${key}" must be one of ${oneOf(list)}, or be left out.`)
  problems.push(...checkPicture(data.picture))
  return problems
}
