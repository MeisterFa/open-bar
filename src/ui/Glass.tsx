import { memo, useId } from 'react'
import { colorOf, garnishOf, layersOf, sliceOf } from '../data.ts'
import { darker, mix } from '../logic/color.ts'
import type { Cocktail, GlassShape, Theme } from '../types.ts'
import { pixelGlass } from './pixels.ts'

type Shape = { body: string; top: number; bottom: number; stem?: string; ice?: boolean; straw?: boolean; rim: [number, number]; handle?: string }
const stem = (y: number) => `M57 ${y}H63V131C74 132 84 134 85 140H35C36 134 46 132 57 131Z`
const SHAPES: Record<GlassShape, Shape> = {
  highball: { body: 'M32 20H88L81 140H39Z', top: 44, bottom: 140, ice: true, straw: true, rim: [33, 28] },
  rocks: { body: 'M24 60H96L89 140H31Z', top: 82, bottom: 140, ice: true, rim: [91, 60] },
  coupe: { body: 'M14 34H106C104 70 84 84 60 84S16 70 14 34Z', top: 46, bottom: 84, stem: stem(82), rim: [98, 34] },
  martini: { body: 'M10 30H110L60 92Z', top: 43, bottom: 92, stem: stem(86), rim: [25, 38] },
  wine: { body: 'M28 20H92C100 66 88 96 60 96S20 66 28 20Z', top: 46, bottom: 96, stem: stem(94), ice: true, rim: [31, 26] },
  flute: { body: 'M42 12H78C83 64 76 100 60 100S37 64 42 12Z', top: 28, bottom: 100, stem: stem(98), rim: [76, 18] },
  shot: { body: 'M38 78H82L77 140H43Z', top: 90, bottom: 140, rim: [82, 78] },
  mug: { body: 'M26 40H86V134Q86 140 80 140H32Q26 140 26 134Z', top: 40, bottom: 140, rim: [42, 36], handle: 'M86 60C116 54 116 116 86 112' },
}

function Slice({ at: [x, y], color }: { at: [number, number]; color: string }) {
  const pale = mix([{ color, weight: 0.25 }, { color: '#ffffff', weight: 0.75 }])
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill={darker(color, 0.12)} /><circle r="12.6" fill={pale} /><circle r="11" fill={color} />
      <path d="M0-11V11M-11 0H11M-7.8-7.8L7.8 7.8M-7.8 7.8L7.8-7.8" stroke={pale} strokeWidth="2" />
    </g>
  )
}

/** Leaves behind the glass, a cherry or an olive in front of it. */
function Garnish({ at: [x, y], kind, color }: { at: [number, number]; kind: 'leaf' | 'cherry' | 'olive'; color: string }) {
  if (kind === 'leaf') return (
    <g transform={`translate(${x} ${y + 6})`}>
      {[-46, 38, -4].map((turn, i) => <g key={turn} transform={`rotate(${turn})`}><path d="M0 2C-10-6-10-18 0-27C10-18 10-6 0 2Z" fill={i === 2 ? color : darker(color, 0.22)} /><path d="M0-3V-20" stroke={darker(color, 0.4)} strokeWidth="1.6" /></g>)}
    </g>
  )
  return (
    <g transform={`translate(${x} ${y - 3})`}>
      {kind === 'cherry' ? <path d="M1-7Q3-20 14-24" fill="none" stroke={darker(color, 0.45)} strokeWidth="2.4" strokeLinecap="round" /> : <path d="M-22 15L17-12" stroke={darker(color, 0.5)} strokeWidth="2.4" strokeLinecap="round" />}
      <circle r="8.5" fill={color} /><circle cx="-3" cy="-3" r="2.3" fill="#ffffff" fillOpacity=".75" />{kind === 'olive' && <circle cx="5" cy="-3.4" r="2.4" fill="#d3402f" />}
    </g>
  )
}

/** Draws a cocktail from its recipe, in the style of the theme. New cocktails need no picture. */
export const Glass = memo(function Glass({ cocktail, look, size = 140 }: { cocktail: Cocktail; look: Theme['glass']; size?: number }) {
  const clip = useId()
  const slice = sliceOf(cocktail), garnish = garnishOf(cocktail)
  const box = { width: size * 0.8, height: size, 'aria-hidden': true, className: 'glass' } as const
  // Mules come in copper mugs, hot drinks in glass ones.
  const copper = cocktail.glass === 'mug' && look !== 'layers' && cocktail.ingredients.some((i) => i.id === 'ginger-beer')
  if (look === 'pixel') return <svg {...box} viewBox="0 0 20 22" preserveAspectRatio="xMidYMax meet" shapeRendering="crispEdges">{pixelGlass(cocktail.glass, copper ? '#d98149' : colorOf(cocktail), slice).map(([fill, d]) => <path key={fill} fill={fill} d={d} />)}</svg>

  const s = SHAPES[cocktail.glass]
  const color = copper ? '#d98a5b' : colorOf(cocktail)
  const height = s.bottom - s.top
  const layers = layersOf(cocktail)
  const total = layers.reduce((sum, l) => sum + l.amount, 0) || 1
  let y = s.bottom
  const line = { flat: 0, layers: 3, line: 2.5, print: 5 }[look]
  /** The free side of the rim, opposite the fruit. */
  const across: [number, number] = [120 - s.rim[0] + (s.rim[0] < 60 ? -8 : 8), s.rim[1]]
  const shift = look === 'print' ? 'translate(4 3)' : undefined
  return (
    <svg {...box} viewBox="0 0 120 150">
      <clipPath id={clip}><path d={s.body} /></clipPath>
      {(look === 'flat' || look === 'line') && <clipPath id={clip + 's'}><path d={`M0 ${s.top}H46V${s.bottom - 12}H0Z`} /></clipPath>}
      {garnish?.kind === 'leaf' && look !== 'layers' && <Garnish at={across} {...garnish} />}
      {s.handle && <path d={s.handle} fill="none" stroke={line ? 'var(--glass-line)' : darker(color)} strokeWidth={line ? 11 + line : 10} />}
      {s.handle && line > 0 && <path d={s.handle} fill="none" stroke={copper ? color : '#ffffff'} strokeWidth="8" />}
      <path d={s.body} className="glass-body" />
      {s.stem && <path d={s.stem} className="glass-stem" />}
      <g clipPath={`url(#${clip})`}>
        <g transform={shift}>
          {look === 'layers'
            ? layers.map((l) => { const h = (l.amount / total) * height; y -= h; return <rect key={l.id} x="0" y={y} width="120" height={h + 0.5} fill={l.color} /> })
            : <rect x="0" y={s.top} width="120" height={height} fill={color} />}
          {look !== 'layers' && <rect x="74" y={s.top} width="46" height={height} fill={darker(color, 0.16)} />}
        </g>
        {s.ice && look !== 'layers' && look !== 'print' && <g fill="#ffffff" fillOpacity=".6"><rect x="42" y={s.top + 6} width="19" height="19" rx="4" transform={`rotate(-10 51 ${s.top + 15})`} /><rect x="56" y={s.top + 29} width="17" height="17" rx="4" transform={`rotate(14 64 ${s.top + 37})`} /></g>}
        {(look === 'flat' || look === 'line') && !copper && <><path d={s.body} transform="translate(8 5)" fill="none" stroke="#ffffff" strokeOpacity=".42" strokeWidth="4.5" clipPath={`url(#${clip}s)`} /><rect x="0" y={s.top} width="120" height="3" fill="#ffffff" fillOpacity=".35" /></>}
        {copper && <rect x="34" y="52" width="6" height="62" rx="3" fill="#ffffff" fillOpacity=".5" />}
      </g>
      {line > 0 && <g fill="none" stroke="var(--glass-line)" strokeWidth={line} strokeLinejoin="round">{s.stem && <path d={s.stem} />}<path d={s.body} /></g>}
      {garnish && garnish.kind !== 'leaf' && look !== 'layers' && <Garnish at={across} {...garnish} />}
      {s.straw && look !== 'layers' && <path d="M66 74L84 4" stroke="var(--button)" strokeWidth="6" />}
      {slice && look !== 'layers' && <Slice at={s.rim} color={slice} />}
    </svg>
  )
})

/** Bottles on the shopping list, filled as far as the party needs them. */
export function Bottles({ packs, pack, amount, color, look }: { packs: number; pack: number; amount: number; color: string; look: Theme['glass'] }) {
  if (packs > 6) return null
  return (
    <span className="bottles" aria-hidden="true">
      {Array.from({ length: packs }, (_, i) => {
        const fill = Math.min(1, Math.max(0, (amount - i * pack) / pack))
        return look === 'pixel'
          ? <svg key={i} width="24" height="44" viewBox="0 0 12 22" shapeRendering="crispEdges"><path fill="var(--button)" d="M4 0h4v3H4z" /><path fill="currentColor" d="M4 3h4v5h3v14H1V8h3z" /><path fill="var(--list)" d="M5 3h2v5H5zM2 9h8v12H2z" /><path fill={color} d={`M2 ${21 - Math.round(fill * 12)}h8v${Math.round(fill * 12)}H2z`} /></svg>
          : <svg key={i} width="20" height="54" viewBox="0 0 20 54"><path fill="#ffffff" d="M2 19Q2 14 7 13V2H13V13Q18 14 18 19V52H2Z" /><path fill={color} d={`M2 ${52 - fill * 34}H18V52H2Z`} /><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M2 19Q2 14 7 13V2H13V13Q18 14 18 19V52H2Z" /></svg>
      })}
    </span>
  )
}
