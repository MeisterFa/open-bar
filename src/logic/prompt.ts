import { FONTS, bodyFonts } from '../fonts.ts'
import type { Theme } from '../types.ts'
import { checkTheme, COLOR_KEYS, CORNERS, GLASS_STYLES, LAYOUTS, MAX_PICTURE, PLACES } from './validate.ts'

const options = (list: readonly string[]) => list.map((x) => `"${x}"`).join(' | ')

/** The text people give to their own AI assistant. */
export function themePrompt(occasion: string): string {
  const fonts = Object.entries(FONTS).map(([name, f]) => `- ${name}: ${f.feel}`).join('\n')
  return `Design a theme for a web app that plans cocktail parties.

Occasion: ${occasion.trim() || 'a birthday party'}

Answer with one JSON object and nothing else. It must have exactly these fields:

{
  "name": { "en": "short name", "de": "short German name" },
  "occasion": { "en": "2 to 4 words, e.g. Summer party", "de": "the same in German" },
  "colors": { ${COLOR_KEYS.map((k) => `"${k}": "#rrggbb"`).join(', ')} },
  "fonts": { "heading": "...", "body": "..." },
  "corners": ${options(CORNERS)},
  "cocktails": ${options(LAYOUTS)},
  "glass": ${options(GLASS_STYLES)},
  "picturePlace": ${options(PLACES)},
  "picture": "<svg ...>...</svg>"
}

Colours
- Each pair is a background and the text on it: page/pageText (page and form), hero/heroText (top of the page), shelf/shelfText (behind the cocktail cards), card/cardText (a cocktail card), picked/pickedText (a chosen card), button/buttonText, numbers/numbersText (drink numbers), list/listText (shopping list).
- Every pair needs a contrast of at least 4.5 to 1.
- "outline" is used for borders and glass outlines and must stand out from card and shelf.
- "button" marks the most important buttons and must clearly stand out from page, hero, shelf, card and list.
- Choose a bold palette taken from the occasion. Use strong fields of colour. Avoid grey, purple gradients and plain black with neon.

Fonts, use only these names:
${fonts}
For "body" use one of: ${bodyFonts.join(', ')}.

Shapes
- corners: square = hard edges, soft = slightly rounded, round = very round, arch = Art Deco arches, pixel = video game boxes, slim = barely rounded with thin lines, like a streaming app.
- cocktails: cards = picture cards, rows = big names in a list, glasses = tall glasses showing each ingredient as a layer, posters = film posters in rows that scroll sideways.
- glass: layers = ingredient layers, flat = flat illustration, line = fine outlines, print = thick outlines with shifted ink, pixel = pixel art.
- picturePlace: beside = to the right of the headline, above = full width over the headline, below = full width under the headline, behind = fills the top with the headline at the upper left on the hero colour, full = one large scene behind the whole top that fades into the hero colour, with the headline at the lower left.

Picture
- One illustrated scene for the occasion as a complete SVG, with xmlns="http://www.w3.org/2000/svg" and a viewBox. Use about 1280 by 640, or 640 by 640 for "beside".
- Few large, confident shapes in the theme's colours, with one light direction and three to five layers of depth. No text and no real people or brands.
- For "behind", keep the upper left empty and leave the background transparent.
- For "full", use about 1600 by 900, put the main subject in the right half and keep the left half calm and close to the hero colour.
- Not allowed: script, style, image, use, a, foreignObject, animation, event handlers and links to anything outside the SVG.
- Under ${Math.round(MAX_PICTURE / 1000 / 2)} KB. Use single quotes inside the SVG so the JSON stays valid.`
}

/** Finds the theme in a pasted answer, repairs small slips and checks it. */
export function readTheme(answer: string): { theme: Theme | null; problems: string[]; found: boolean } {
  const start = answer.indexOf('{'), end = answer.lastIndexOf('}')
  let data: unknown
  try {
    data = JSON.parse(answer.slice(start, end + 1))
  } catch {
    return { theme: null, problems: [], found: false }
  }
  if (start < 0 || typeof data !== 'object' || data === null || Array.isArray(data)) return { theme: null, problems: [], found: false }
  const theme = data as Record<string, unknown>
  delete theme.id
  theme.picture ??= ''
  if (typeof theme.picture === 'string') {
    theme.picture = theme.picture.trim()
    if (theme.picture && !/xmlns\s*=/i.test(theme.picture as string)) theme.picture = (theme.picture as string).replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')
  }
  const colors = theme.colors
  if (typeof colors === 'object' && colors !== null) for (const [k, v] of Object.entries(colors)) {
    if (typeof v === 'string' && /^#[0-9a-f]{3}$/i.test(v)) (colors as Record<string, string>)[k] = '#' + [...v.slice(1)].map((c) => c + c).join('')
  }
  const problems = checkTheme(theme)
  return { theme: problems.length ? null : ({ ...theme, id: 'custom' } as Theme), problems, found: true }
}
