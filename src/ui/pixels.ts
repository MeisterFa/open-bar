import { darker } from '../logic/color.ts'
import type { GlassShape } from '../types.ts'

const INK = '#10303f', GLASS = '#d9f3f1', WHITE = '#ffffff', STRAW = '#ff6155'

class Canvas {
  readonly cells: (string | null)[][] = Array.from({ length: 22 }, () => new Array<string | null>(20).fill(null))
  dot(x: number, y: number, c: string | null) { if (this.cells[y] && x >= 0 && x < 20) this.cells[y]![x] = c }
  rect(x: number, y: number, w: number, h: number, c: string | null) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c) }
  disc(cx: number, cy: number, r: number, c: string) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.dot(cx + x, cy + y, c) }
  /** One path per colour. */
  paths(): [string, string][] {
    const by = new Map<string, string>()
    this.cells.forEach((row, y) => {
      for (let x = 0; x < 20;) {
        const c = row[x]!
        let end = x + 1
        while (end < 20 && row[end] === c) end++
        if (c) by.set(c, (by.get(c) ?? '') + `M${x} ${y}h${end - x}v1h-${end - x}z`)
        x = end
      }
    })
    return [...by]
  }
}
/** A bowl from rows of [left edge, width]; the first `empty` rows hold no drink. */
function bowl(p: Canvas, top: number, rows: [number, number][], empty: number, color: string, dark: string) {
  rows.forEach(([x, w], i) => {
    p.rect(x, top + i, w, 1, INK)
    if (w > 2) p.rect(x + 1, top + i, w - 2, 1, i < empty ? GLASS : color)
    if (w > 5 && i >= empty) p.rect(x + w - 4, top + i, 3, 1, dark)
  })
  const y = top + rows.length
  p.rect(8, y, 4, 1, INK)
  p.rect(9, y + 1, 2, 20 - y - 1, INK)
  p.rect(5, 20, 10, 2, INK)
}

const cache = new Map<string, [string, string][]>()
export function pixelGlass(shape: GlassShape, color: string, slice?: string): [string, string][] {
  const key = `${shape}${color}${slice}`
  const hit = cache.get(key)
  if (hit) return hit
  const p = new Canvas(), dark = darker(color, 0.18)
  let rim: [number, number] = [4, 5]
  if (shape === 'highball') {
    for (let k = 0; k < 7; k++) p.rect(12 + (k >> 1), 6 - k, 2, 1, STRAW)
    p.rect(5, 4, 10, 18, INK); p.rect(6, 4, 8, 17, GLASS); p.rect(6, 7, 8, 14, color); p.rect(12, 7, 2, 14, dark)
    p.rect(7, 9, 1, 8, WHITE); p.rect(9, 10, 2, 2, WHITE); p.rect(10, 15, 2, 2, WHITE)
  } else if (shape === 'rocks') {
    p.rect(3, 8, 14, 14, INK); p.rect(4, 8, 12, 13, GLASS); p.rect(4, 11, 12, 10, color); p.rect(13, 11, 3, 10, dark); p.rect(6, 10, 4, 4, WHITE); p.rect(10, 14, 3, 3, WHITE)
    rim = [15, 7]
  } else if (shape === 'mug') {
    const copper = color, deep = darker(color, 0.3)
    p.rect(3, 6, 12, 16, INK); p.rect(4, 7, 10, 14, copper); p.rect(12, 7, 2, 14, deep); p.rect(5, 9, 1, 9, WHITE)
    p.rect(15, 9, 4, 9, INK); p.rect(15, 11, 2, 5, null); p.rect(4, 11, 10, 1, deep); p.rect(4, 18, 10, 1, deep); p.rect(5, 4, 8, 2, GLASS)
    rim = [9, 3]
  } else if (shape === 'shot') {
    p.rect(6, 12, 8, 10, INK); p.rect(7, 12, 6, 9, GLASS); p.rect(7, 14, 6, 7, color); p.rect(11, 14, 2, 7, dark); p.rect(8, 15, 1, 4, WHITE)
    rim = [14, 11]
  } else if (shape === 'coupe') {
    bowl(p, 5, [[1, 18], [1, 18], [2, 16], [3, 14], [4, 12], [6, 8]], 1, color, dark); p.rect(4, 6, 2, 1, WHITE)
    rim = [16, 4]
  } else if (shape === 'martini') {
    bowl(p, 4, [[1, 18], [2, 16], [3, 14], [4, 12], [5, 10], [6, 8], [7, 6], [8, 4]], 2, color, dark); p.rect(5, 6, 2, 1, WHITE)
  } else if (shape === 'wine') {
    bowl(p, 3, [[4, 12], [3, 14], [3, 14], [3, 14], [3, 14], [3, 14], [4, 12], [5, 10], [6, 8]], 3, color, dark); p.rect(5, 6, 1, 4, WHITE); p.rect(8, 7, 3, 3, WHITE)
  } else {
    bowl(p, 1, [[6, 8], [6, 8], [6, 8], [6, 8], [6, 8], [6, 8], [6, 8], [6, 8], [6, 8], [7, 6], [7, 6], [8, 4]], 2, color, dark); p.rect(8, 4, 1, 6, WHITE)
    rim = [14, 3]
  }
  if (slice) {
    const [x, y] = rim, pale = '#fff7c2'
    p.disc(x, y, 3, INK); p.disc(x, y, 2, slice)
    for (const [i, j] of [[0, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]] as const) p.dot(x + i, y + j, pale)
  }
  const out = p.paths()
  cache.set(key, out)
  return out
}
