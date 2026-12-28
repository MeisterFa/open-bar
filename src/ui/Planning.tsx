import { useEffect, useState } from 'react'
import { ingredients } from '../data.ts'
import { amount } from '../i18n.ts'
import { MAX_TOTAL } from '../logic/party.ts'
import type { BuyItem, Plan } from '../logic/plan.ts'
import type { Cocktail, Party } from '../types.ts'
import { tint, useShared } from './context.ts'
import { copyText } from './Dialog.tsx'
import { Bottles, Glass } from './Glass.tsx'

export type PlanRow = { cocktail: Cocktail; count: number; fixed: boolean }

/** A number field that can be empty while typing and only reports whole numbers in range. */
function NumberField({ id, label, value, onChange, disabled }: { id: string; label: string; value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  return (
    <input id={id} type="number" inputMode="numeric" min={1} max={MAX_TOTAL} aria-label={label} value={text} disabled={disabled}
      onChange={(e) => { setText(e.target.value); const n = Number(e.target.value); if (e.target.value && Number.isInteger(n) && n >= 1 && n <= MAX_TOTAL) onChange(n) }}
      onBlur={() => setText(String(value))} />
  )
}

export function Numbers({ party, rows, plan, setTotal, fix, remove }: { party: Party; rows: PlanRow[]; plan: Plan; setTotal: (n: number) => void; fix: (id: string, n: number | null) => void; remove: (id: string) => void }) {
  const { t, theme } = useShared()
  if (!rows.length) return null
  const allFixed = rows.every((r) => r.fixed)
  const most = Math.max(...rows.map((r) => r.count))
  return (
    <section id="numbers" className="band numbers">
      <div className="wrap">
        <h2>{t.numbersTitle}</h2>
        <div className="numbers-top">
          <label className="total" htmlFor="total"><NumberField id="total" label={t.totalLabel} value={allFixed || plan.raised ? plan.total : party.total} onChange={setTotal} disabled={allFixed} /><span>{t.totalLabel}</span></label>
          <p>{allFixed ? t.allFixed : plan.raised ? t.raised(plan.total) : t.numbersText}</p>
        </div>
        <ul className="counts">
          {rows.map(({ cocktail: c, count, fixed }) => (
            <li key={c.id}>
              <span className="tile" style={tint(c)}><Glass cocktail={c} look={theme.glass} size={64} /></span>
              <div className="count-top"><strong>{c.name}</strong>{fixed && <span className="fixed">{t.fixed}<button type="button" className="link" onClick={() => fix(c.id, null)}>{t.auto}</button></span>}</div>
              <div className="count-row">
                <div className="bar" aria-hidden="true"><span style={{ width: `${(count / most) * 100}%` }} /></div>
                <div className="stepper">
                  <button type="button" aria-label={t.fewer(c.name)} disabled={count <= 1} onClick={() => fix(c.id, count - 1)}>−</button>
                  <NumberField id={`count-${c.id}`} label={t.numberOf(c.name)} value={count} onChange={(n) => fix(c.id, n)} />
                  <button type="button" aria-label={t.more(c.name)} disabled={count >= MAX_TOTAL} onClick={() => fix(c.id, count + 1)}>+</button>
                  <button type="button" className="remove" aria-label={t.removeHint(c.name)} title={t.removeHint(c.name)} onClick={() => remove(c.id)}><svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3L13 13M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function ShoppingList({ items, party, title, tick }: { items: BuyItem[]; party: Party; title: string; tick: (id: string) => void }) {
  const { t, lang, theme } = useShared()
  const [copied, setCopied] = useState<boolean | string>(false)
  const bought = new Set(party.bought)
  const done = items.filter((i) => bought.has(i.id)).length
  const buy = (i: BuyItem) => (i.packs ? `${i.packs} × ${amount(lang, i.ingredient.pack!, 'ml')}` : amount(lang, i.ingredient.unit === 'piece' ? Math.ceil(i.amount - 1e-6) : i.amount, i.ingredient.unit))
  const spare = (i: BuyItem) => (!i.spare ? t.noSpare : i.tight ? t.hardlySpare(amount(lang, i.spare, 'ml')) : t.spare(amount(lang, i.spare, 'ml')))
  const text = () => [title, '', ...items.map((i) => `${bought.has(i.id) ? '[x]' : '[ ]'} ${i.ingredient.name[lang]}: ${buy(i)}${i.packs ? ` (${t.needed(amount(lang, i.amount, 'ml'))})` : ''}`)].join('\n')
  const copy = async () => {
    const value = text()
    const ok = await copyText(value)
    setCopied(ok || value)
    if (ok) setTimeout(() => setCopied(false), 2500)
  }
  return (
    <section id="list" className="band list">
      <div className="wrap">
        <h2>{t.listTitle}</h2>
        <p className="print-only">{title}</p>
        {!items.length ? <p>{t.listEmpty}</p> : <>
          <ul className="buy">
            {items.map((i) => (
              <li key={i.id} className={bought.has(i.id) ? 'done' : i.tight ? 'tight' : undefined}>
                <label htmlFor={`buy-${i.id}`}>
                  <input id={`buy-${i.id}`} type="checkbox" checked={bought.has(i.id)} onChange={() => tick(i.id)} />
                  <span className="buy-name"><strong>{i.ingredient.name[lang]}</strong>{i.packs && <span>{t.needed(amount(lang, i.amount, 'ml'))}, <span className={i.tight ? 'warn' : undefined}>{spare(i)}</span></span>}</span>
                  {i.packs && <Bottles packs={i.packs} pack={i.ingredient.pack!} amount={i.amount} color={ingredients[i.id]!.color} look={theme.glass} />}
                  <span className="buy-amount">{buy(i)}</span>
                </label>
              </li>
            ))}
          </ul>
          {items.some((i) => i.tight) && <p className="note">{t.tightNote}</p>}
          <div className="actions">
            <button type="button" className="btn main" onClick={copy}>{copied === true ? t.copied : t.copyList}</button>
            <button type="button" className="btn plain" onClick={() => window.print()}>{t.print}</button>
            <span role="status">{t.bought(done, items.length)}</span>
          </div>
          {typeof copied === 'string' && <textarea className="copy-box" readOnly rows={6} value={copied} aria-label={t.copyList} onFocus={(e) => e.target.select()} />}
        </>}
      </div>
    </section>
  )
}
