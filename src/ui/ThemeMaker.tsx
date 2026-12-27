import { useState } from 'react'
import { cocktails, repoUrl } from '../data.ts'
import { fileName } from '../logic/party.ts'
import { readTheme, themePrompt } from '../logic/prompt.ts'
import type { Theme } from '../types.ts'
import { pictureUrl, themeProps, useShared } from './context.ts'
import { copyText, Dialog } from './Dialog.tsx'
import { Glass } from './Glass.tsx'

export function ThemeMaker({ onUse, onClose }: { onUse: (theme: Theme) => void; onClose: () => void }) {
  const { t, lang } = useShared()
  const [occasion, setOccasion] = useState('')
  const [answer, setAnswer] = useState('')
  const [problems, setProblems] = useState<string[]>([])
  const [theme, setTheme] = useState<Theme | null>(null)
  const [note, setNote] = useState('')
  const [showPrompt, setShowPrompt] = useState(false)

  const copy = async (what: string, text: string) => {
    const ok = await copyText(text)
    setNote(ok ? what : '')
    if (!ok && what === 'prompt') setShowPrompt(true)
    if (ok) setTimeout(() => setNote(''), 2500)
  }
  const check = () => {
    const result = readTheme(answer)
    setTheme(result.theme)
    setProblems(result.found ? result.problems : [t.makerNotJson])
  }
  const shareable = () => { const { id: _, ...rest } = theme!; return JSON.stringify(rest, null, 2) }
  return (
    <Dialog title={t.makerTitle} onClose={onClose} wide>
      <p>{t.makerIntro}</p>
      <section className="step">
        <label className="field" htmlFor="occasion"><span>{t.maker1}</span><input id="occasion" value={occasion} maxLength={300} placeholder={t.makerPlaceholder} onChange={(e) => setOccasion(e.target.value)} /></label>
        <div className="actions">
          <button type="button" className="btn main" onClick={() => copy('prompt', themePrompt(occasion))}>{note === 'prompt' ? t.copied : t.makerCopy}</button>
          <button type="button" className="link" aria-expanded={showPrompt} onClick={() => setShowPrompt(!showPrompt)}>{t.makerSee}</button>
        </div>
        {showPrompt && <textarea className="copy-box" readOnly rows={8} value={themePrompt(occasion)} aria-label={t.makerSee} onFocus={(e) => e.target.select()} />}
      </section>
      <section className="step">
        <label className="field" htmlFor="answer"><span>{t.maker2}</span><textarea id="answer" rows={5} value={answer} spellCheck={false} onChange={(e) => { setAnswer(e.target.value); setTheme(null); setProblems([]) }} /></label>
        <p>{t.maker2Text}</p>
        <button type="button" className="btn main" disabled={!answer.trim()} onClick={check}>{t.makerTry}</button>
        {problems.length > 0 && <div className="problems" role="alert">
          <strong>{t.makerProblems}</strong>
          <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          {problems[0] !== t.makerNotJson && <button type="button" className="btn plain" onClick={() => copy('problems', `Please fix these problems in the theme and answer with the complete JSON again:\n${problems.map((p) => `- ${p}`).join('\n')}`)}>{note === 'problems' ? t.copied : t.makerCopyProblems}</button>}
        </div>}
      </section>
      {theme && <section className="step">
        <h3>{t.maker3}</h3>
        <div className="themed preview" {...themeProps(theme)}>
          {theme.picture && <img src={pictureUrl(theme.picture)} alt="" />}
          <div className="preview-text"><strong>{theme.name[lang]}</strong><span>{theme.occasion[lang]}</span></div>
          <div className="preview-shelf">{cocktails.slice(0, 3).map((c, i) => <div key={c.id} className={i === 1 ? 'on' : ''}><Glass cocktail={c} look={theme.glass} size={80} /><strong>{c.name}</strong></div>)}</div>
        </div>
        <div className="actions"><button type="button" className="btn main" onClick={() => onUse(theme)}>{t.makerUse}</button></div>
        {repoUrl && <p><a href={`${repoUrl}/new/main?filename=themes/${fileName(theme.name.en, 'my-theme')}.json`} target="_blank" rel="noreferrer" onClick={() => { void copy('theme', shareable()) }}>{t.makerPropose}</a><br />{t.makerProposeText}</p>}
      </section>}
    </Dialog>
  )
}
