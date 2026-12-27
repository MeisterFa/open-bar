type Rgb = [number, number, number]

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

export function rgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const hex = (c: Rgb) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')

/** Weighted average of colours. */
export function mix(parts: { color: string; weight: number }[]): string {
  const total = parts.reduce((sum, p) => sum + p.weight, 0)
  if (!total) return '#ffffff'
  const out: Rgb = [0, 0, 0]
  for (const p of parts) rgb(p.color).forEach((v, i) => { out[i as 0 | 1 | 2] += (v * p.weight) / total })
  return hex(out)
}
export const darker = (color: string, by = 0.2) => mix([{ color, weight: 1 - by }, { color: '#1a0f12', weight: by }])

function luminance(color: string) {
  const [r, g, b] = rgb(color).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
/** Two deep, rich tones for a film poster behind a drink. Yellow and green move away from muddy olive. */
export function posterTones(drink: string, turn = 0): { field: string; light: string } {
  const [r, g, b] = rgb(drink).map((v) => v / 255) as Rgb
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  let hue = !d ? 15 : max === r ? 60 * ((g - b) / d) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4)
  hue = (hue + 360) % 360
  if (hue > 38 && hue <= 75) hue -= 36
  else if (hue > 75 && hue < 160) hue += 62
  hue = Math.round(hue + turn + 360) % 360
  return { field: `hsl(${hue} 66% 22%)`, light: `hsl(${hue} 68% 38%)` }
}
export const readableOn = (background: string) => (contrast(background, '#15151a') >= contrast(background, '#ffffff') ? '#15151a' : '#ffffff')
