import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cocktails, ingredients, layersOf } from '../data.ts'
import { kindNames } from '../i18n.ts'
import { readableOn } from '../logic/color.ts'
import { groupByKind, isAlcoholFree, suggest, type Kind, type Suggestion } from '../logic/suggest.ts'
import type { Cocktail, Party } from '../types.ts'
import { posterArt, tint, useShared } from './context.ts'
import { Glass } from './Glass.tsx'

const SEARCH_FROM = 9
/** With fewer drinks there is nothing to filter. */
const GROUP_FROM = 24
/** Drinks shown at first, and added with every "Show more". */
const PAGE = 12
const ROW = 18
/** Height in pixels per ml in the layered glasses, and the tallest glass. */
const SCALE = 1.3, TALLEST = 380
type Props = { party: Party; toggle: (id: string) => void }
type Filter = Kind | 'all' | 'picked'

const kinds = groupByKind(cocktails, ingredients)
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '')
/** Ingredients are found by their English and their German name, whatever language is on. */
const searchText = new Map(cocktails.map((c) => [c.id, plain([c.name, ...c.ingredients.flatMap((i) => Object.values(ingredients[i.id]!.name))].join(' '))]))

export function useWords() {
  const { lang } = useShared()
  return (c: Cocktail) => {
    const text = c.ingredients.filter((i) => i.id !== 'ice').map((i) => ingredients[i.id]!.name[lang]).join(', ')
    return text.charAt(0).toUpperCase() + text.slice(1)
  }
}

export function Cocktails({ party, toggle }: Props) {
  const { t, lang, theme } = useShared()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [limit, setLimit] = useState(PAGE)
  const bar = useRef<HTMLDivElement>(null)
  const picked = new Set(party.picks.map((p) => p.id))
  const active = filter === 'picked' && !picked.size ? 'all' : filter
  const words = plain(query).split(/[\s,]+/).filter(Boolean)
  const shelf = active === 'all' ? cocktails : active === 'picked' ? cocktails.filter((c) => picked.has(c.id)) : kinds.get(active) ?? []
  const shown = words.length ? shelf.filter((c) => { const text = searchText.get(c.id)!; return words.every((w) => text.includes(w)) }) : shelf
  const filters = cocktails.length >= GROUP_FROM
  const posters = theme.cocktails === 'posters', rows = posters && filters && active === 'all' && !words.length
  const size = theme.cocktails === 'glasses' ? limit * 1.5 : limit
  const choose = (next: Filter, jump = false) => {
    setFilter(next)
    setLimit(PAGE)
    if (jump) requestAnimationFrame(() => { document.getElementById('cocktails')!.scrollIntoView(); bar.current?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true }) })
  }
  const drink = (c: Cocktail, below = false) => <Drink key={c.id} cocktail={c} on={picked.has(c.id)} toggle={toggle} below={below} />
  return (
    <section id="cocktails" className="band shelf">
      <div className="wrap">
        <h2>{t.cocktailsTitle}</h2>
        {cocktails.length >= SEARCH_FROM && <label className="field search"><span>{t.searchLabel}</span><input id="search" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }} /></label>}
        {filters && <div ref={bar} className="filters" role="group" aria-label={t.filterLabel}>
          {(['all', ...(picked.size ? ['picked' as const] : []), ...kinds.keys()] as Filter[]).map((f) => (
            <button key={f} type="button" className="filter" aria-pressed={f === active} onClick={() => choose(f)}>{f === 'all' ? t.allDrinks : f === 'picked' ? `${t.picked} (${picked.size})` : kindNames[f][lang]}</button>
          ))}
        </div>}
        {filters && <p className="found" role="status">{shown.length ? t.found(shown.length) : t.noMatch}</p>}
        {!filters && shown.length === 0 && <p>{t.noMatch}</p>}
        {rows
          ? [...(picked.size ? [['picked', cocktails.filter((c) => picked.has(c.id))] as const] : []), ...kinds].map(([id, list]) => {
            const title = id === 'picked' ? t.picked : kindNames[id][lang]
            return (
              <PosterRow key={id} title={title} more={list.length > ROW && <button type="button" className="link" aria-label={t.showAll(list.length, title)} onClick={() => choose(id, true)}>{t.all(list.length)}</button>}>
                {list.slice(0, ROW).map((c) => drink(c, true))}
              </PosterRow>
            )
          })
          : posters && !filters ? <PosterRow>{shown.map((c) => drink(c))}</PosterRow>
            : <ul className={`drinks ${theme.cocktails}${posters ? ' wall' : ''}`}>{shown.slice(0, size).map((c) => drink(c))}</ul>}
        {!rows && !(posters && !filters) && shown.length > size && <div className="actions more"><button type="button" className="btn plain" onClick={() => setLimit(limit + PAGE * 2)}>{t.showMore}</button></div>}
        {theme.cocktails === 'glasses' && <p className="note">{t.layersNote}</p>}
        <Ideas party={party} toggle={toggle} />
      </div>
      {picked.size > 0 && filters && <div className="picked-bar"><strong>{t.picked}: {t.found(picked.size)}</strong><a className="btn main" href="#numbers">{t.toNumbers}</a></div>}
    </section>
  )
}

/** One row of posters that scrolls sideways. The arrows only show when there is more to see. */
function PosterRow({ title, more: button, children }: { title?: string; more?: ReactNode; children: ReactNode }) {
  const { t } = useShared()
  const list = useRef<HTMLUListElement>(null)
  const [more, setMore] = useState({ back: false, on: false })
  useEffect(() => {
    const el = list.current!
    const look = () => setMore({ back: el.scrollLeft > 4, on: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
    look()
    const watch = new ResizeObserver(look)
    watch.observe(el)
    el.addEventListener('scroll', look, { passive: true })
    return () => { watch.disconnect(); el.removeEventListener('scroll', look) }
  }, [children])
  const go = (way: 1 | -1) => list.current!.scrollBy({ left: way * list.current!.clientWidth * 0.8 })
  return (
    <div className="poster-row">
      {title && <div className="row-title"><h3>{title}</h3>{button}</div>}
      <div className="poster-view">
        <ul ref={list} className="drinks posters">{children}</ul>
        {more.back && <button type="button" className="arrow back" aria-label={t.scrollBack} onClick={() => go(-1)}><Arrow d="M15 3L6 12L15 21" /></button>}
        {more.on && <button type="button" className="arrow on" aria-label={t.scrollOn} onClick={() => go(1)}><Arrow d="M9 3L18 12L9 21" /></button>}
      </div>
    </div>
  )
}
const Arrow = ({ d }: { d: string }) => <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="3" /></svg>

function Drink({ cocktail: c, on, toggle, below }: { cocktail: Cocktail; on: boolean; toggle: (id: string) => void; /** The name sits under a row title. */ below?: boolean }) {
  const { t, lang, theme, showRecipe } = useShared()
  const words = useWords()
  const Name = below ? 'h4' : 'h3'
  const layers = layersOf(c), scale = Math.min(SCALE, TALLEST / layers.reduce((sum, l) => sum + l.amount, 0))
  const free = isAlcoholFree(c, ingredients) && <span className="tag">{t.noAlcohol}</span>
  return (
    <li className={on ? 'drink on' : 'drink'}>
      {theme.cocktails === 'posters' ? <div className="poster" {...posterArt(c)}><Glass cocktail={c} look={theme.glass} size={210} /><Name>{c.name}</Name></div>
        : theme.cocktails === 'glasses'
        ? <div className="tumbler">{[...layers].reverse().map((l) => <div key={l.id} style={{ height: Math.max(26, l.amount * scale), background: l.color, color: readableOn(l.color) }}><span>{ingredients[l.id]!.name[lang]}</span><span>{l.amount.toLocaleString(lang)}</span></div>)}</div>
        : <div className="stage" style={tint(c)}><Glass cocktail={c} look={theme.glass} size={theme.cocktails === 'rows' ? 96 : 150} /></div>}
      {theme.cocktails !== 'posters' && <h3>{c.name}</h3>}
      {theme.cocktails === 'glasses' ? free && <p>{free}</p> : <p>{words(c)}{free}</p>}
      <div className="drink-buttons">
        <button type="button" className="btn plain" onClick={() => showRecipe(c.id)} aria-label={t.recipeOf(c.name)}>{t.recipe}</button>
        <button type="button" className={on ? 'btn main' : 'btn plain'} aria-pressed={on} aria-label={on ? t.removeHint(c.name) : t.addHint(c.name)} onClick={() => toggle(c.id)}>{on ? <><Check />{t.picked}</> : t.add}</button>
      </div>
    </li>
  )
}
const Check = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8.5L6 12.5L14 3.5" fill="none" stroke="currentColor" strokeWidth="3" /></svg>

function Ideas({ party, toggle }: Props) {
  const { t } = useShared()
  const { fits, different } = useMemo(() => {
    const picked = new Set(party.picks.map((p) => p.id))
    return suggest(cocktails.filter((c) => picked.has(c.id)), cocktails, ingredients)
  }, [party.picks])
  if (!fits.length && !different.length) return null
  return (
    <div className="ideas">
      {fits.length > 0 && <IdeaList title={t.fitsTitle} text={t.fitsText} list={fits} toggle={toggle} />}
      {different.length > 0 && <IdeaList title={t.differentTitle} text={t.differentText} list={different} toggle={toggle} />}
    </div>
  )
}
function IdeaList({ title, text, list, toggle }: { title: string; text: string; list: Suggestion[]; toggle: (id: string) => void }) {
  const { t, lang, theme } = useShared()
  return (
    <section>
      <h3>{title}</h3>
      <p>{text}</p>
      <ul>
        {list.map(({ cocktail: c, extra }) => (
          <li key={c.id} className="idea">
            <span className="tile" style={tint(c)}><Glass cocktail={c} look={theme.glass} size={64} /></span>
            <div><strong>{c.name}</strong><span>{extra.length ? t.extra(extra.map((id) => ingredients[id]!.name[lang]).join(', ')) : t.nothingExtra}</span></div>
            <button type="button" className="btn plain" aria-label={t.addHint(c.name)} onClick={() => toggle(c.id)}>{t.add}</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
