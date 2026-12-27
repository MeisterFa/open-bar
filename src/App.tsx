import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cocktailById, ingredients, known, repoUrl, themeById, themes } from './data.ts'
import { glassNames, longDate, recipeAmount, strings } from './i18n.ts'
import { DEFAULT_THEME, emptyParty, fileName, fromCode, fromFile, readParty, toCode, toFile, type Loaded } from './logic/party.ts'
import { planCounts, shoppingList } from './logic/plan.ts'
import { isAlcoholFree } from './logic/suggest.ts'
import type { Lang, Party, Theme } from './types.ts'
import { Cocktails } from './ui/Cocktails.tsx'
import { Context, headingFont, pictureUrl, themeProps, type Shared } from './ui/context.ts'
import { copyText, Dialog } from './ui/Dialog.tsx'
import { Glass } from './ui/Glass.tsx'
import { PartyMenu } from './ui/PartyMenu.tsx'
import { Numbers, ShoppingList, type PlanRow } from './ui/Planning.tsx'
import { ThemeMaker } from './ui/ThemeMaker.tsx'

const STORE = 'cocktail-party-planner'
type Stored = { lang: Lang; party: Party; soldOut: string[] }

function readStore(): Stored {
  const lang: Lang = navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'
  try {
    const data = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Partial<Stored> | null
    return {
      lang: data?.lang === 'de' || data?.lang === 'en' ? data.lang : lang,
      party: readParty(data?.party, known)?.party ?? emptyParty(),
      soldOut: Array.isArray(data?.soldOut) ? data.soldOut.filter((id) => known.cocktails.has(id)) : [],
    }
  } catch {
    return { lang, party: emptyParty(), soldOut: [] }
  }
}
const isUsed = (p: Party) => p.picks.length > 0 || p.name !== '' || p.date !== '' || p.customTheme !== undefined

type Note = 'badFile' | 'badLink' | 'themeLost' | 'noStorage' | { missing: string[] }
type Open = null | { recipe: string } | 'maker' | 'restart' | { replace: Loaded }

export function App() {
  const [first] = useState(readStore)
  const [lang, setLang] = useState(first.lang)
  const [party, setParty] = useState(first.party)
  const [soldOut, setSoldOut] = useState(first.soldOut)
  const [open, setOpen] = useState<Open>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [menu, setMenu] = useState(location.hash === '#menu')
  const [link, setLink] = useState<'' | 'copied' | string>('')
  const picker = useRef<HTMLInputElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const current = useRef(party)
  current.current = party
  const t = strings[lang]
  const theme = (party.theme === 'custom' ? party.customTheme : themeById.get(party.theme)) ?? themeById.get(DEFAULT_THEME)!
  const update = useCallback((change: Partial<Party> | ((p: Party) => Partial<Party>)) => { setParty((p) => ({ ...p, ...(typeof change === 'function' ? change(p) : change) })); setLink('') }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ lang, party, soldOut }))
    } catch {
      setNotes((n) => (n.includes('noStorage') ? n : [...n, 'noStorage']))
    }
  }, [lang, party, soldOut])

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => { document.title = party.name ? `${party.name} – ${t.app}` : t.app }, [party.name, t])
  useEffect(() => { document.body.style.background = menu ? theme.colors.shelf : theme.colors.page }, [theme, menu])

  const accept = useCallback((loaded: Loaded) => {
    setParty(loaded.party)
    setSoldOut([])
    setLink('')
    setNotes([...(loaded.missing.length ? [{ missing: loaded.missing }] : []), ...(loaded.themeLost ? ['themeLost' as const] : [])])
    setOpen(null)
  }, [])
  const receive = useCallback((loaded: Loaded | null, bad: Note) => {
    if (!loaded) setNotes([bad])
    else if (isUsed(current.current)) setOpen({ replace: loaded })
    else accept(loaded)
  }, [accept])

  useEffect(() => {
    const read = () => {
      setMenu(location.hash === '#menu')
      if (!location.hash.startsWith('#p=')) return
      const loaded = fromCode(location.hash.slice(3), known)
      history.replaceState(null, '', location.pathname + location.search)
      receive(loaded, 'badLink')
    }
    read()
    addEventListener('hashchange', read)
    return () => removeEventListener('hashchange', read)
  }, [receive])

  const plan = useMemo(() => planCounts(party.picks.map((p) => ({ cocktail: cocktailById.get(p.id)!, fixed: p.fixed })), ingredients, party.total), [party.picks, party.total])
  const rows: PlanRow[] = party.picks.map((p, i) => ({ cocktail: cocktailById.get(p.id)!, count: plan.counts[i]!, fixed: p.fixed !== null }))
  const items = useMemo(() => shoppingList(party.picks.map((p, i) => ({ cocktail: cocktailById.get(p.id)!, count: plan.counts[i]! })), ingredients), [party.picks, plan])

  const toggle = (id: string) => update(({ picks }) => ({ picks: picks.some((p) => p.id === id) ? picks.filter((p) => p.id !== id) : [...picks, { id, fixed: null }] }))
  const fix = (id: string, n: number | null) => update(({ picks }) => ({ picks: picks.map((p) => (p.id === id ? { ...p, fixed: n } : p)) }))
  const tick = (id: string) => update(({ bought }) => ({ bought: bought.includes(id) ? bought.filter((b) => b !== id) : [...bought, id] }))
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toFile(party)], { type: 'application/json' }))
    a.download = `${fileName(party.name)}.party.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  }
  const share = async () => {
    const url = `${location.origin}${location.pathname}#p=${toCode(party)}`
    setLink((await copyText(url)) ? 'copied' : url)
  }
  const openMenu = () => { location.hash = 'menu' }
  const closeMenu = () => { history.replaceState(null, '', location.pathname + location.search); setMenu(false) }

  const shared: Shared = { lang, t, theme, showRecipe: (id) => setOpen({ recipe: id }) }
  const summary = [party.date && longDate(lang, party.date), rows.length > 0 && t.drinks(plan.total)].filter(Boolean).join(', ')
  const noteText = (n: Note) => (typeof n === 'object' ? t.missing(n.missing.join(', ')) : t[n])

  return (
    <Context value={shared}>
      <div className="themed app" {...themeProps(theme)}>
        {menu ? <PartyMenu party={party} list={rows.map((r) => r.cocktail)} soldOut={new Set(soldOut)} onClose={closeMenu} /> : <>
          <a className="skip" href="#party">{t.skip}</a>
          <div className="top">
            <header className="wrap site-header">
              <strong>{t.app}</strong>
              <nav aria-label={t.app}><a href="#cocktails">{t.navCocktails}</a><a href="#list">{t.navList}</a><button type="button" className="link" lang={lang === 'en' ? 'de' : 'en'} onClick={() => setLang(lang === 'en' ? 'de' : 'en')}>{t.otherLang}</button></nav>
            </header>
            <section className={theme.picture ? 'hero' : 'hero no-picture'}>
              {theme.picture && <img className="hero-picture" src={pictureUrl(theme.picture)} alt="" />}
              <div className="hero-text"><div className="hero-box">
                <h1>{party.name || t.headline.map((l) => <span key={l}>{l} </span>)}</h1>
                <div><p>{party.name && summary ? summary : t.intro}</p>
                  <div className="actions">
                    {rows.length ? <button type="button" className="btn main" onClick={openMenu}>{t.menu}</button> : <button type="button" className="btn main" onClick={() => { document.getElementById('party')!.scrollIntoView(); nameField.current?.focus({ preventScroll: true }) }}>{t.start}</button>}
                    <button type="button" className="btn plain" onClick={() => picker.current!.click()}>{t.open}</button>
                    <input ref={picker} id="open-file" type="file" accept=".json,application/json" hidden onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) receive(file.size < 2_000_000 ? fromFile(await file.text(), known) : null, 'badFile') }} />
                  </div>
                </div>
              </div></div>
            </section>
          </div>
          {notes.length > 0 && <div className="notes" role="status">{notes.map((n) => <p key={noteText(n)}>{noteText(n)}</p>)}<button type="button" className="link" onClick={() => setNotes([])}>{t.dismiss}</button></div>}
          <main>
            <section id="party" className="band page">
              <div className="wrap">
                <h2>{t.partyTitle}</h2>
                <div className="party-fields">
                  <label className="field" htmlFor="party-name"><span>{t.nameLabel}</span><input id="party-name" ref={nameField} value={party.name} maxLength={80} placeholder={t.namePlaceholder} onChange={(e) => update({ name: e.target.value })} /></label>
                  <label className="field date" htmlFor="party-date"><span>{t.dateLabel}</span><input id="party-date" type="date" value={party.date} onChange={(e) => update({ date: e.target.value })} /></label>
                </div>
                <h3 id="themes">{t.themeLabel}</h3>
                <div className="themes" role="group" aria-labelledby="themes">
                  {[...themes, ...(party.customTheme ? [party.customTheme] : [])].map((x) => (
                    <button key={x.id} type="button" aria-pressed={x.id === theme.id} className="theme" style={{ background: x.colors.hero, color: x.colors.heroText }} onClick={() => update({ theme: x.id })}>
                      <strong style={headingFont(x)}>{x.name[lang]}</strong><span>{x.id === 'custom' ? t.themeOwn : x.occasion[lang]}</span>
                      <span className="chips" aria-hidden="true">{[x.colors.shelf, x.colors.picked, x.colors.button, x.colors.numbers].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
                    </button>
                  ))}
                  <button type="button" className="theme new" onClick={() => setOpen('maker')}><strong>+</strong><span>{t.themeMake}</span></button>
                </div>
              </div>
            </section>
            <Cocktails party={party} toggle={toggle} />
            <Numbers party={party} rows={rows} plan={plan} setTotal={(total) => update({ total })} fix={fix} remove={toggle} />
            <ShoppingList items={items} party={party} title={[party.name || t.listTitle, summary].filter(Boolean).join(', ')} tick={tick} />
            <section id="share" className="band page">
              <div className="wrap">
                <h2>{t.shareTitle}</h2>
                <p>{t.shareText}</p>
                <div className="actions">
                  <button type="button" className="btn main" onClick={download}>{t.download}</button>
                  <button type="button" className="btn plain" onClick={share}>{link === 'copied' ? t.copied : t.copyLink}</button>
                  <button type="button" className="btn plain" onClick={() => setOpen('restart')}>{t.restart}</button>
                </div>
                {link && link !== 'copied' && <label className="field" htmlFor="share-link"><span>{t.linkManual}</span><input id="share-link" readOnly value={link} onFocus={(e) => e.target.select()} /></label>}
                <p className="note">{party.theme === 'custom' ? t.linkTheme : t.shareNote}</p>
              </div>
            </section>
          </main>
          <footer className="site-footer"><div className="wrap"><span>{t.footerCocktail}</span>{repoUrl ? <a href={`${repoUrl}#add-a-cocktail`}>{t.footerAdd}</a> : <span>{t.footerLocal}</span>}<a href="recipe-credits.txt">{t.credits}</a></div></footer>
        </>}

        {typeof open === 'object' && open && 'recipe' in open && <RecipeDialog id={open.recipe} shared={shared} onClose={() => setOpen(null)} soldOut={menu ? soldOut.includes(open.recipe) : undefined} toggleSold={() => setSoldOut((s) => (s.includes(open.recipe) ? s.filter((x) => x !== open.recipe) : [...s, open.recipe]))} />}
        {open === 'maker' && <ThemeMaker onClose={() => setOpen(null)} onUse={(custom: Theme) => { update({ customTheme: custom, theme: 'custom' }); setOpen(null); window.scrollTo(0, 0) }} />}
        {open === 'restart' && <Dialog title={t.restartTitle} onClose={() => setOpen(null)}><p>{t.restartText}</p><div className="actions"><button type="button" className="btn main" onClick={download}>{t.download}</button><button type="button" className="btn plain" onClick={() => { setParty(emptyParty()); setSoldOut([]); setLink(''); setNotes([]); setOpen(null); window.scrollTo(0, 0) }}>{t.restartYes}</button><button type="button" className="btn plain" onClick={() => setOpen(null)}>{t.cancel}</button></div></Dialog>}
        {typeof open === 'object' && open && 'replace' in open && <Dialog title={t.replaceTitle} onClose={() => setOpen(null)}><p>{t.replaceText(party.name)}</p><div className="actions"><button type="button" className="btn main" onClick={() => accept(open.replace)}>{t.replaceYes}</button><button type="button" className="btn plain" onClick={download}>{t.download}</button><button type="button" className="btn plain" onClick={() => setOpen(null)}>{t.cancel}</button></div></Dialog>}
      </div>
    </Context>
  )
}

function RecipeDialog({ id, onClose, shared: { t, lang, theme }, soldOut, toggleSold }: { id: string; onClose: () => void; shared: Shared; soldOut: boolean | undefined; toggleSold: () => void }) {
  const c = cocktailById.get(id)!
  const other: Lang = lang === 'en' ? 'de' : 'en'
  const steps = c.steps[lang] ?? c.steps[other] ?? []
  return (
    <Dialog title={c.name} onClose={onClose}>
      <div className="recipe">
        <div className="stage"><Glass cocktail={c} look={theme.glass} size={150} /></div>
        <div>
          <p>{glassNames[c.glass][lang]}. {t.forOne}:{isAlcoholFree(c, ingredients) && <span className="tag">{t.noAlcohol}</span>}</p>
          <ul>{c.ingredients.map((i) => <li key={i.id}><strong>{recipeAmount(lang, i.amount, i.unit)}</strong> {(i.unit === 'piece' && i.amount <= 1 && ingredients[i.id]!.one || ingredients[i.id]!.name)[lang]}{ingredients[i.id]!.alcohol === 'bitters' && i.amount >= 1 && i.amount <= 12 && ` (${t.dashes(Math.round(i.amount))})`}</li>)}</ul>
        </div>
      </div>
      <ol lang={c.steps[lang] ? lang : other}>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {c.source && <p className="note">{t.source}: <a href={c.source} target="_blank" rel="noreferrer">{new URL(c.source).hostname.replace('www.', '')}</a></p>}
      {soldOut !== undefined && <div className="actions"><button type="button" className="btn plain" aria-pressed={soldOut} onClick={toggleSold}>{soldOut ? t.markThere : t.markSold}</button></div>}
    </Dialog>
  )
}
