import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useShared } from './context.ts'

export function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useShared()
  const ref = useRef<HTMLDialogElement>(null)
  // A layout effect closes the window before it is removed, so the focus returns to the button that opened it.
  useLayoutEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} className={wide ? 'dialog wide' : 'dialog'} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="dialog-inner">
        <header><h2>{title}</h2><button type="button" className="icon-btn" aria-label={t.close} onClick={onClose}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3L17 17M17 3L3 17" stroke="currentColor" strokeWidth="3" /></svg></button></header>
        {children}
      </div>
    </dialog>
  )
}

/** Copies text. Returns false where the browser does not allow it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
