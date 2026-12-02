import { useEffect, useRef } from 'react'
import { faultText, slowMotionText, unitsText } from '../content/gearbox'
import { panelText, parts } from '../content/parts'
import type { ConverterFault } from '../sim/drivetrain'
import { Segmented } from '../ui/Segmented'
import type { Units } from '../units'
import type { PartId, ThingToTry, TryIt } from '../content/parts'
import styles from './Gearbox.module.css'

const FAULTS: ConverterFault[] = ['none', 'statorFreewheel', 'lockupDead']
const UNITS: Units[] = ['metric', 'uk', 'us']
const SLOW_MOTION: Array<'off' | 'on'> = ['off', 'on']

/**
 * The right-hand panel. With a part selected it explains that part (plain
 * words, plus a deeper expander); otherwise it shows "Things to try" and a
 * list of every part, which is also how keyboard users reach the
 * explanations without clicking in the 3D view.
 */
export function PartsPanel(props: {
  partIds: readonly PartId[]
  thingsToTry: readonly ThingToTry[]
  /** A tip's button was pressed. */
  onTry: (tryIt: TryIt) => void
  note: string
  units: Units
  onUnits: (units: Units) => void
  slowMotion: boolean
  onSlowMotion: (on: boolean) => void
  /** False for a gearbox without a lock-up clutch: "Lock-up won't apply" isn't offered. */
  hasLockup: boolean
  fault: ConverterFault
  onFault: (fault: ConverterFault) => void
  selected: PartId | null
  onSelect: (id: PartId | null) => void
  onClose: () => void
}) {
  const { partIds, thingsToTry, onTry, note, units, onUnits, slowMotion, onSlowMotion, hasLockup, fault, onFault, selected, onSelect, onClose } = props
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
          <div className={styles.units}>
            <Segmented
              name="units"
              label={unitsText.label}
              options={UNITS.map((u) => ({ value: u, label: unitsText.options[u] }))}
              value={units}
              onChange={onUnits}
            />
          </div>
          <div className={styles.units}>
            <Segmented
              name="slowMotion"
              label={slowMotionText.label}
              options={SLOW_MOTION.map((v) => ({ value: v, label: slowMotionText.options[v] }))}
              value={slowMotion ? 'on' : 'off'}
              onChange={(v) => onSlowMotion(v === 'on')}
            />
          </div>
          <label className={styles.breakIt}>
            <span>{faultText.label}</span>
            <select value={fault} onChange={(e) => onFault(e.target.value as ConverterFault)}>
              {FAULTS.filter((f) => hasLockup || f !== 'lockupDead').map((f) => (
                <option key={f} value={f}>
                  {faultText.options[f]}
                </option>
              ))}
            </select>
          </label>
          {fault !== 'none' && (
            <div className={styles.faultAbout}>
              {faultText.about[fault].map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
          <ul className={styles.tips}>
            {thingsToTry.map((t) =>
              typeof t === 'string' ? (
                <li key={t}>{t}</li>
              ) : (
                <li key={t.text}>
                  {t.text}
                  <span className={styles.tryIt}>
                    {t.tryIt.map((b) => (
                      <button key={b.label} type="button" onClick={() => onTry(b)}>
                        {b.label}
                      </button>
                    ))}
                  </span>
                </li>
              ),
            )}
          </ul>
          <h3 className={styles.panelSubtitle}>{panelText.partsTitle}</h3>
          <ul className={styles.partList}>
            {partIds.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => onSelect(id)}>
                  {parts[id].title}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className={styles.panelNote}>{note}</p>
    </aside>
  )
}
