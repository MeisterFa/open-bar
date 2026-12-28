import { contrast, mix } from '../logic/color.ts'
import type { Edge, Pattern, Theme, ThemeColors } from '../types.ts'

/**
 * Decoration of a design: how one part of the page meets the next, and a quiet pattern behind the drinks.
 * An edge is one tile that repeats sideways.
 * - rise: the lower part grows into the upper one. hang: the upper part drips into the lower one. Both only use the shape of the tile.
 * - cap: like hang, but always in the colour of the cards.
 * - on: a coloured band that lies on the line.
 */
type EdgeArt = { way: 'rise' | 'hang' | 'cap' | 'on'; w: number; h: number; art: (c: ThemeColors) => string }
const shape = (d: string) => () => `<path fill-rule="evenodd" d="${d}"/>`

const EDGES: Record<Edge, EdgeArt | undefined> = {
  none: undefined,
  wave: { way: 'rise', w: 168, h: 18, art: shape('M0 18V9Q21-3 42 5T84 9T126 6T168 9V18z') },
  zigzag: { way: 'rise', w: 30, h: 16, art: shape('M0 16L15 0L30 16z') },
  steps: { way: 'rise', w: 128, h: 24, art: shape('M0 24V16H16V8H32V0H56V8H72V16H88V8H112V16H128V24z') },
  fans: { way: 'rise', w: 60, h: 30, art: shape('M0 30V27H3A27 27 0 0 1 57 27H60V30z') },
  film: { way: 'rise', w: 34, h: 26, art: shape('M0 0H34V26H0zM9 8Q9 6 11 6H23Q25 6 25 8V18Q25 20 23 20H11Q9 20 9 18z') },
  grass: { way: 'rise', w: 132, h: 30, art: shape('M0 30V24Q4 14 1 6Q11 13 12 23Q14 9 24 0Q22 13 25 22Q31 12 41 9Q35 17 37 24Q42 10 38 2Q50 10 51 23Q56 15 66 12Q60 18 62 24Q66 8 78 3Q73 14 76 23Q82 17 92 16Q86 20 88 24Q90 11 84 5Q98 11 101 23Q106 10 118 6Q111 15 114 23Q121 16 132 15V30z') },
  drips: { way: 'hang', w: 340, h: 58, art: shape('M0 0H340V12Q328 12 326 24V30A9 9 0 0 1 308 30V22Q306 12 296 12T284 20V46A10 10 0 0 1 264 46V24Q262 13 250 13T236 20V24A8 8 0 0 1 220 24V20Q216 12 200 12T182 24V38A9 9 0 0 1 164 38V20Q162 12 150 12T138 18A7 7 0 0 1 124 18Q122 12 112 12T98 24V48A10 10 0 0 1 78 48V22Q76 12 64 12T50 22V26A8 8 0 0 1 34 26V20Q30 12 18 12H0z') },
  snow: { way: 'cap', w: 300, h: 34, art: shape('M0 0H300V14Q288 13 280 20Q268 31 254 23Q246 18 238 21Q222 27 212 18Q204 12 194 18Q176 34 156 26Q146 21 138 22Q124 25 116 17Q106 9 94 17Q78 30 62 24Q52 19 44 21Q26 25 18 18Q10 13 0 14z') },
  stripes: { way: 'on', w: 40, h: 40, art: (c) => [c.outline, c.button, c.shelf, c.card, c.numbers].map((x, i) => `<path fill="${x}" d="M0 ${i * 8}H40V${i * 8 + 8.5}H0z"/>`).join('') },
  rope: { way: 'on', w: 26, h: 18, art: (c) => `<path fill="${c.outline}" d="M0 0H26V18H0z"/><path fill="${mix([{ color: c.picked, weight: 0.55 }, { color: c.card, weight: 0.45 }])}" d="M1 14Q3 5 15 3H24Q22 13 10 15H2Q1 15 1 14z"/><path fill="none" stroke="${c.outline}" stroke-width="1.6" d="M7 13Q9 8 18 5"/>` },
  glow: { way: 'on', w: 40, h: 4, art: (c) => `<path fill="${mix([{ color: c.outline, weight: 0.6 }, { color: '#ffffff', weight: 0.4 }])}" d="M0 0H40V4H0z"/>` },
}

/** soft: how much white goes into a light colour, for patterns that would be too loud behind text. */
type PatternArt = { w: number; h: number; soft?: number; art: (line: string, back: string) => string }
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const flake = (x: number, y: number, r: number) => many(3, (i) => { const a = (i * Math.PI) / 3 + 0.3, dx = Math.cos(a) * r, dy = Math.sin(a) * r; return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}` })
const bat = (x: number, y: number, k: number) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 6Q-6-4-10-8L-9 2Q-34-26-66-8Q-48-6-46 10Q-34 0-26 14Q-12 4 0 24Q12 4 26 14Q34 0 46 10Q48-6 66-8Q34-26 9 2L10-8Q6-4 0 6z"/>`

const PATTERNS: Record<Pattern, PatternArt | undefined> = {
  none: undefined,
  bubbles: { w: 220, h: 220, art: (line) => `<g fill="none" stroke="${line}" stroke-width="3">${[[30, 40, 11], [52, 78, 5], [128, 26, 6], [176, 92, 15], [150, 128, 6], [84, 150, 9], [24, 176, 6], [196, 188, 7], [112, 200, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` },
  gingham: { w: 56, h: 56, art: (line) => `<path fill="${line}" fill-opacity=".45" d="M0 0H28V56H0z"/><path fill="${line}" fill-opacity=".45" d="M0 0H56V28H0z"/>` },
  pixels: { w: 144, h: 144, art: (line) => `<path fill="${line}" shape-rendering="crispEdges" d="M20 16h4v4h4v4h-4v4h-4v-4h-4v-4h4zM92 40h4v4h-4zM116 88h4v4h4v4h-4v4h-4v-4h-4v-4h4zM52 76h4v4h-4zM28 116h4v4h-4zM76 124h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>` },
  halftone: { w: 20, h: 20, art: (line) => `<circle cx="5" cy="5" r="2.6" fill="${line}"/><circle cx="15" cy="15" r="2.6" fill="${line}"/>` },
  curtain: { w: 96, h: 40, art: (line, back) => `<linearGradient id="a"><stop stop-color="${back}"/><stop offset=".3" stop-color="${line}"/><stop offset=".52" stop-color="${back}"/><stop offset=".78" stop-color="${line}" stop-opacity=".5"/><stop offset="1" stop-color="${back}"/></linearGradient><path fill="url(#a)" d="M0 0H96V40H0z"/>` },
  grid: { w: 56, h: 56, art: (line) => `<path fill="none" stroke="${line}" stroke-width="2" d="M0 1H56M1 0V56"/>` },
  tapa: { w: 96, h: 80, soft: 0.15, art: (line) => `<path fill="${line}" d="M0 34L12 12L24 34zM24 34L36 12L48 34zM48 34L60 12L72 34zM72 34L84 12L96 34zM0 40H96V43H0zM0 3H96V6H0zM24 49L34 60L24 71L14 60zM72 49L82 60L72 71L62 60zM48 53L55 60L48 67L41 60zM0 53L7 60L0 67zM96 53L89 60L96 67z"/>` },
  planks: { w: 760, h: 216, soft: 0.2, art: (line) => `<g fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"><path stroke-width="5" d="M0 2H760M0 74H760M0 146H760M180 2V74M560 74V146M330 146V216"/><path d="M20 28q60-12 130 3M230 50q120 14 230-5M500 26q90 12 220 0M30 100q120-14 230 5M300 124q90 11 200-3M600 98q60-9 130 4M60 176q110-13 220 6M380 196q90 9 170-5M600 172q70-11 140 2M250 20q40 6 80 0M640 128q40 5 80-2"/><path d="M640 48q16-13 34 0q-16 13-34 0zM120 118q16-13 34 0q-16 13-34 0z"/></g><g fill="${line}">${[[166, 18], [194, 18], [546, 90], [574, 90], [316, 162], [344, 162], [166, 60], [194, 60], [546, 132], [574, 132], [316, 204], [344, 204]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}</g>` },
  bats: { w: 300, h: 230, art: (line) => `<g fill="${line}">${bat(70, 50, 0.42)}${bat(214, 104, 0.6)}${bat(96, 178, 0.32)}<circle cx="160" cy="30" r="2"/><circle cx="26" cy="116" r="2"/><circle cx="262" cy="30" r="2.5"/><circle cx="150" cy="140" r="2"/><circle cx="252" cy="196" r="2"/><circle cx="30" cy="212" r="2.5"/></g>` },
  // Overlapping fans, each row in front of the one above.
  fans: { w: 80, h: 40, art: (line, back) => `<g fill="${back}" stroke="${line}" stroke-width="2">${many(5, (row) => many(3, (i) => [39, 28, 17, 6].map((r) => `<circle cx="${i * 80 - (row % 2) * 40}" cy="${row * 20}" r="${r}"/>`).join('')))}</g>` },
  circles: { w: 148, h: 148, soft: 0.14, art: (line, back) => `<g fill="${line}">${[[74, 74], [0, 0], [148, 0], [0, 148], [148, 148]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="51"/><circle cx="${x}" cy="${y}" r="39" fill="${back}"/><circle cx="${x}" cy="${y}" r="27"/><circle cx="${x}" cy="${y}" r="14" fill="${back}"/>`).join('')}</g>` },
  flakes: { w: 210, h: 210, art: (line) => `<path fill="none" stroke="${line}" stroke-width="3.5" stroke-linecap="round" d="${flake(44, 48, 15)}${flake(150, 96, 20)}${flake(66, 164, 11)}"/><g fill="${line}">${[[104, 26, 4], [186, 34, 5], [20, 108, 4], [104, 126, 3], [186, 172, 4], [122, 190, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` },
}

const url = (w: number, h: number, art: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${art}</svg>`)}")`
/** Just visible: lighter on strong light colours, a hint of the text colour everywhere else. */
export function patternTone(back: string, text: string, soft = 0.28): string {
  const white = contrast(back, '#ffffff')
  return white > 1.25 && white < 3 ? mix([{ color: back, weight: 1 - soft }, { color: '#ffffff', weight: soft }]) : mix([{ color: back, weight: 0.92 }, { color: text, weight: 0.08 }])
}

/** The decoration as CSS variables and the way the edge is drawn. */
export function decorOf({ colors: c, edge = 'none', pattern = 'none' }: Theme) {
  const e = EDGES[edge], p = PATTERNS[pattern]
  const vars: Record<string, string> = {}
  if (e) Object.assign(vars, { '--edge-art': url(e.w, e.h, e.art(c)), '--edge-w': `${e.w}px`, '--edge-h': `${e.h}px` })
  if (p) Object.assign(vars, { '--shelf-art': url(p.w, p.h, p.art(patternTone(c.shelf, c.shelfText, p.soft), c.shelf)), '--numbers-art': url(p.w, p.h, p.art(patternTone(c.numbers, c.numbersText, p.soft), c.numbers)) })
  return { vars, way: e?.way }
}
