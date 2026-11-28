import { useEffect, useRef } from 'react'
import { representativeNote } from '../content/gearbox'
import { panelText, parts, thingsToTry } from '../content/parts'
import type { PartId } from '../content/parts'
import styles from './Gearbox.module.css'

const PART_IDS = Object.keys(parts) as PartId[]

/**
 * The right-hand panel. With a part selected it explains that part (plain
 * words, plus a deeper expander); otherwise it shows "Things to try" and a
 * list of every part, which is also how keyboard users reach the
 * explanations without clicking in the 3D view.
 */
export function PartsPanel(props: { selected: PartId | null; onSelect: (id: PartId | null) => void; onClose: () => void }) {
  const { selected, onSelect, onClose } = props
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the new heading so keyboard and screen-reader users land on the content.
  useEffect(() => {
    headingRef.current?.focus()
  }, [selected])

  // Escape closes the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const entry = selected ? parts[selected] : null
  return (
    <aside className={styles.panel} aria-label={entry ? entry.title : panelText.tipsTitle}>
      <button type="button" className={styles.panelClose} onClick={onClose} aria-label={panelText.close}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>

      {entry ? (
        <>
          <h2 className={styles.panelTitle} ref={headingRef} tabIndex={-1}>
            {entry.title}
          </h2>
          {entry.simple.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {entry.advanced && (
            <details className={styles.details}>
              <summary>{panelText.advanced}</summary>
              {entry.advanced.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </details>
          )}
          <button type="button" className={styles.panelBack} onClick={() => onSelect(null)}>
            {panelText.back}
          </button>
        </>
      ) : (
        <>
          <h2 className={styles.panelTitle} ref={headingRef} tabIndex={-1}>
            {panelText.tipsTitle}
          </h2>
          <ul className={styles.tips}>
            {thingsToTry.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3 className={styles.panelSubtitle}>{panelText.partsTitle}</h3>
          <ul className={styles.partList}>
            {PART_IDS.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => onSelect(id)}>
                  {parts[id].title}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className={styles.panelNote}>{representativeNote}</p>
    </aside>
  )
}
