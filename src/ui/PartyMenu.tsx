import { useEffect, useRef } from 'react'
import { ingredients } from '../data.ts'
import { longDate } from '../i18n.ts'
import { isAlcoholFree } from '../logic/suggest.ts'
import type { Cocktail, Party } from '../types.ts'
import { useWords } from './Cocktails.tsx'
import { posterArt, useShared } from './context.ts'
import { Glass } from './Glass.tsx'

/** The full-screen menu for the evening. */
export function PartyMenu({ party, list, soldOut, onClose }: { party: Party; list: Cocktail[]; soldOut: ReadonlySet<string>; onClose: () => void }) {
  const { t, lang, theme, showRecipe } = useShared()
  const words = useWords()
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus(); window.scrollTo(0, 0) }, [])
  const close = () => { if (document.fullscreenElement) void document.exitFullscreen(); onClose() }
  return (
    <main className="party-menu shelf">
      <div className="wrap">
        <div className="menu-bar">
          <button type="button" className="btn plain" onClick={close}>{t.back}</button>
          {document.fullscreenEnabled && <button type="button" className="btn plain" onClick={() => { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()) }}>{t.full}</button>}
        </div>
        <h1 ref={title} tabIndex={-1}>{party.name || t.navCocktails}</h1>
        {party.date && <p className="menu-date">{longDate(lang, party.date)}</p>}
        {!list.length ? <p>{t.menuEmpty}</p> : <>
          <ul className="menu-list">
            {list.map((c) => {
              const out = soldOut.has(c.id)
              return (
                <li key={c.id}>
                  <button type="button" className={out ? 'menu-item out' : 'menu-item'} onClick={() => showRecipe(c.id)}>
                    <span className="stage" {...posterArt(c)}><Glass cocktail={c} look={theme.glass} size={170} /></span>
                    <span className="menu-name">{c.name}</span>
                    <span>{words(c)}</span>
                    {out ? <span className="tag strong">{t.soldOut}</span> : isAlcoholFree(c, ingredients) && <span className="tag">{t.noAlcohol}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="note">{t.menuHint}</p>
        </>}
      </div>
    </main>
  )
}
