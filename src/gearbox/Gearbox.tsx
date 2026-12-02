import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { silenceEngineSound, updateEngineSound } from '../audio/engineSound'
import { cardText, coastingText, controlText, faultText, phaseLines, shiftCaption, slowMotionText } from '../content/gearbox'
import { panelText } from '../content/parts'
import type { PartId, TryIt } from '../content/parts'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { ConverterFault, DriveInputs, DriveReadout, LockupMode } from '../sim/drivetrain'
import { startHold, startLiftOff, takesOver } from '../sim/assist'
import { isForward } from '../sim/drivetrain'
import { findHandover, HANDOVER_S, SLOW_MOTION } from '../sim/handover'
import { solveTorques } from '../sim/solver'
import { useLabelRegistry } from '../three/labelTypes'
import { LabelLayer } from '../three/labels'
import type { OrbitControlsHandle } from '../three/orbitControls'
import { Segmented } from '../ui/Segmented'
import styles from './Gearbox.module.css'
import { PartsPanel } from './PartsPanel'
import { formatFuel, formatFuelRate, formatOfficialMpg, formatPower, formatSpeed } from '../units'
import type { Units } from '../units'
import { useDriveSim } from './useDriveSim'
import type { GearboxView } from './views'

const LOCKUP_MODES: LockupMode[] = ['auto', 'on', 'off']
/** What every "Try it" button starts from before its own changes (docs/PLAN.md Phase 10). */
const TRY_DEFAULTS: Omit<DriveInputs, 'fault'> & { fault: ConverterFault } = { throttle: 0, brake: 0, selector: 'D', lockup: 'auto', fault: 'none' }
const rpm = (n: number) => Math.round(n).toLocaleString('en-GB')
/** The slow-motion caption stays through the slowed handover and 2 s after it, in real milliseconds. */
const CAPTION_MS = (HANDOVER_S / SLOW_MOTION) * 1000 + 2000
/** The panel's width on wide screens (22rem in Gearbox.module.css). */
const PANEL_WIDTH_PX = 352

/** A gearbox screen: the 3D gearbox, the gear card and the control cluster. */
export function Gearbox({ view, units, onUnits }: { view: GearboxView; units: Units; onUnits: (units: Units) => void }) {
  const [inputs, setInputs] = useState<DriveInputs>({ throttle: 0, brake: 1, selector: 'D', lockup: 'auto', fault: 'none' })
  // Slow-motion shifts: a viewing setting, like Units, so "Try it" buttons leave it alone. Not remembered.
  const [slowMotion, setSlowMotion] = useState(false)
  const { state, readout, throttle, assist, timeScale, startAssist, stopAssist } = useDriveSim(inputs, view.truck, slowMotion)
  const { Scene } = view
  // Engine hum follows rpm and throttle (silent unless the visitor turned sound on).
  useEffect(() => updateEngineSound(readout.engineRpm, throttle), [readout.engineRpm, throttle])
  useEffect(() => silenceEngineSound, [])
  const reducedMotion = useReducedMotion()
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const labelRegistry = useLabelRegistry()
  const [panelOpen, setPanelOpen] = useState(false)
  const wideLayout = useMediaQuery('(min-width: 861px)')
  const [selected, setSelected] = useState<PartId | null>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const canvasWrapRef = useRef<HTMLDivElement>(null)
  /**
   * Change controls. The throttle, brake or lever take over from a running
   * helper, leaving the throttle where the helper had it, like lifting your
   * foot off cruise control. Putting the brake on also closes the throttle.
   */
  const set = (patch: Partial<DriveInputs>) => {
    const takeOver = (Object.keys(patch) as Array<keyof DriveInputs>).some(takesOver)
    const helperThrottle = takeOver ? stopAssist() : null
    const handBack = helperThrottle === null ? {} : { throttle: (patch.brake ?? 0) > 0 ? 0 : helperThrottle }
    setInputs((prev) => ({ ...prev, ...handBack, ...patch }))
  }
  /** A tip's "Try it" button: set every control, start its helper, and bring the gearbox into view on phones. */
  const tryIt = (t: TryIt) => {
    setInputs({ ...TRY_DEFAULTS, ...t.set })
    if (t.slowMotion) setSlowMotion(true)
    const { hold, liftOff } = t
    const make = hold !== undefined ? (current: number) => startHold(hold, current) : liftOff !== undefined ? () => startLiftOff(liftOff) : null
    // A lift-off always starts from rest, so every run is the same experiment.
    startAssist(make, (t.fromRest ?? false) || liftOff !== undefined)
    if (!wideLayout) canvasWrapRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  // Camera focus: glide to a selected part; back to the normal view when the panel
  // closes; unchanged for whole-gearbox entries and "Back to things to try".
  const [focus, setFocus] = useState<[number, number, number] | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const focusOn = useCallback(
    (id: PartId | null) => {
      const point = id ? view.focus(id) : null
      if (point) setFocus(point)
    },
    [view],
  )
  /** A 3D part was clicked (or the background, which closes the panel). */
  const selectFromScene = useCallback(
    (id: PartId | null) => {
      setSelected(id)
      setPanelOpen(id !== null)
      if (id) focusOn(id)
      else setFocus(null)
    },
    [focusOn],
  )
  /** A part picked from the panel's list (or null for "Back to things to try"). */
  const selectFromPanel = useCallback(
    (id: PartId | null) => {
      setSelected(id)
      focusOn(id)
    },
    [focusOn],
  )
  const closePanel = useCallback(() => {
    setPanelOpen(false)
    setSelected(null)
    setFocus(null)
  }, [])
  const resetView = () => {
    setFocus(null)
    setResetKey((k) => k + 1)
  }
  // After the panel closes, put focus back on the button that opens it (it only exists once the panel is gone).
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !panelOpen) openButtonRef.current?.focus()
    wasOpen.current = panelOpen
  }, [panelOpen])

  // Slow-motion caption: on each gear change while driving forwards, say what hands over to what.
  const [caption, setCaption] = useState<{ text: string; at: number } | null>(null)
  const last = useRef({ gear: state.gear, forward: isForward(state.selector), engaged: readout.engaged })
  useEffect(() => {
    const before = last.current
    const forward = isForward(state.selector)
    last.current = { gear: state.gear, forward, engaged: readout.engaged }
    if (!slowMotion || !forward || !before.forward || before.gear === state.gear) return
    const box = view.truck.transmission
    const handover = findHandover(box, before.engaged, readout.engaged)
    const text = shiftCaption(
      before.gear,
      state.gear,
      handover,
      (id) => view.elementLabels[id] ?? box.elements[id]?.name ?? id,
      (id) => box.elements[id]?.oneWay === true,
    )
    setCaption({ text, at: performance.now() })
  }, [slowMotion, state.gear, state.selector, readout.engaged, view])
  useEffect(() => {
    if (!caption) return
    const id = setTimeout(() => setCaption(null), CAPTION_MS)
    return () => clearTimeout(id)
  }, [caption])

  const engagedKey = readout.engaged.join(',')
  const loadKey = readout.loadPath.join(',')
  const box = view.truck.transmission
  const loaded = useMemo(() => {
    const t = solveTorques(box, loadKey ? loadKey.split(',') : [])
    return Object.fromEntries(box.gearsets.map((g) => [g.id, t.determined && Math.abs(t.gearsetLoad[g.id] ?? 0) > 1e-9]))
  }, [box, loadKey])
  const labels = useMemo(
    () => view.labels(engagedKey ? engagedKey.split(',') : [], state.lockupEngaged, panelOpen ? selected : null, !wideLayout),
    [view, engagedKey, state.lockupEngaged, panelOpen, selected, wideLayout],
  )

  return (
    <div className={styles.layout}>
      <section className={styles.stage} aria-label="Gearbox">
        <div className={styles.canvasWrap} ref={canvasWrapRef}>
          <Scene
            readout={readout}
            lockupEngaged={state.lockupEngaged}
            loaded={loaded}
            reducedMotion={reducedMotion}
            controlsRef={controlsRef}
            labels={labels}
            labelRegistry={labelRegistry}
            onSelect={selectFromScene}
            labelInsetRight={panelOpen && wideLayout ? PANEL_WIDTH_PX : 0}
            focus={focus}
            resetKey={resetKey}
            timeScale={timeScale}
          />
          <LabelLayer
            labels={labels}
            registry={labelRegistry}
            className={styles.labelLayer}
            labelClass={styles.tag}
            strongClass={styles.tagApplied}
            selectedClass={styles.tagSelected}
          />
          {/* Phones only: the card sits below the controls there, so keep the key numbers in view. */}
          <p className={styles.miniReadout} aria-hidden="true">
            {gearText(readout, inputs)} · {rpm(readout.engineRpm)} rpm · {formatSpeed(readout.speedKmh, units)}
          </p>
          <button type="button" className={styles.resetView} onClick={resetView}>
            {controlText.resetView}
          </button>
          {!panelOpen && (
            <div className={styles.topRight}>
              <button type="button" ref={openButtonRef} className={styles.openPanel} onClick={() => setPanelOpen(true)}>
                {panelText.open}
              </button>
              <p className={styles.note}>{view.note}</p>
            </div>
          )}
        </div>
        {/*
          Slow motion only: what's handing over to what, readable while it plays out. Floats above the
          controls on desktop; on phones it keeps a place under the gearbox so nothing jumps at each shift.
        */}
        {slowMotion && (
          <p className={caption ? styles.caption : styles.captionIdle} role="status">
            {caption ? caption.text : slowMotionText.waiting}
          </p>
        )}
        {panelOpen && (
          <PartsPanel
            partIds={view.partIds}
            thingsToTry={view.thingsToTry}
            onTry={tryIt}
            note={view.note}
            units={units}
            onUnits={onUnits}
            slowMotion={slowMotion}
            onSlowMotion={setSlowMotion}
            hasLockup={view.truck.lockup !== undefined}
            fault={inputs.fault ?? 'none'}
            onFault={(fault) => set({ fault })}
            selected={selected}
            onSelect={selectFromPanel}
            onClose={closePanel}
          />
        )}
        <GearCard view={view} units={units} readout={readout} inputs={inputs} onLockup={(lockup) => set({ lockup })} onFix={() => set({ fault: 'none' })} />
      </section>

      <div className={styles.cluster}>
        <button
          type="button"
          className={inputs.brake > 0 ? styles.brakeOn : styles.brakeOff}
          aria-pressed={inputs.brake > 0}
          onClick={() => set({ brake: inputs.brake > 0 ? 0 : 1 })}
        >
          {inputs.brake > 0 ? controlText.brakeOn : controlText.brakeOff}
        </button>

        <label className={styles.throttle}>
          <span className={styles.throttleLabel}>
            {controlText.throttle} <strong>{Math.round(throttle * 100)}%</strong>
            {assist && (
              <span className={styles.holding}>
                {' · '}
                {assist.kind === 'hold' ? controlText.holding(assist.kmh) : controlText.liftingOff(assist.kmh)}
              </span>
            )}
          </span>
          {/* While Hold is working, the slider shows the throttle it's using; moving it takes over. */}
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(throttle * 100)}
            style={{ ['--fill' as string]: `${throttle * 100}%` }}
            onChange={(e) => set({ throttle: Number(e.target.value) / 100 })}
          />
        </label>

        <Segmented
          name="selector"
          label={controlText.selector}
          hideLabel
          size="large"
          options={view.selectors.map((s) => ({ value: s, label: s }))}
          value={inputs.selector}
          onChange={(selector) => set({ selector })}
        />
      </div>

    </div>
  )
}

/** Top-left card: gear, engine speed, road speed, what the converter is doing, and the lock-up control. */
/** "P", "R", "N", or the lever position and gear, e.g. "D · 3" or "1 · 2" (1 holding 2nd at speed). */
function gearText(r: DriveReadout, inputs: DriveInputs): string {
  if (r.gearLabel === 'P' || r.gearLabel === 'R' || r.gearLabel === 'N') return r.gearLabel
  const lever = inputs.selector === 'P' || inputs.selector === 'R' || inputs.selector === 'N' ? 'D' : inputs.selector
  return `${lever} · ${r.gearLabel}`
}

function GearCard(props: {
  view: GearboxView
  units: Units
  readout: DriveReadout
  inputs: DriveInputs
  onLockup: (mode: LockupMode) => void
  onFix: () => void
}) {
  const { view, units, readout: r, inputs } = props
  const fault: ConverterFault = inputs.fault ?? 'none'
  const freewheeling = fault === 'statorFreewheel' && (r.phase === 'Stall' || r.phase === 'Pulling away')
  const gear = gearText(r, inputs)
  // Only R and P wait for the truck to slow down; 3, 2 and 1 take effect at once.
  const waiting = (inputs.selector === 'R' || inputs.selector === 'P') && inputs.selector !== r.gearLabel
  return (
    <div className={styles.card}>
      <p className={styles.truck}>
        {view.truck.name} · {view.truck.transmission.name}
      </p>
      <p className={styles.gear} aria-live="polite">
        {gear}
      </p>
      {waiting && <p className={styles.waiting}>{cardText.waitingFor(inputs.selector)}</p>}
      {fault !== 'none' && (
        <p className={styles.broken}>
          <span>{faultText.broken[fault]}</span>
          <button type="button" className={styles.fix} onClick={props.onFix}>
            {faultText.fix}
          </button>
        </p>
      )}
      <p className={styles.figures}>
        {rpm(r.engineRpm)} rpm · {formatSpeed(r.speedKmh, units)}
      </p>
      <p className={styles.phase}>
        <span className={styles.phaseName}>
          {cardText.converter}: {r.coasting ? coastingText.name : r.phase}
        </span>
        <span className={styles.phaseLine}>
          {r.coasting ? coastingText[r.coasting] : freewheeling ? faultText.freewheelPhaseLine : phaseLines[r.phase]}
        </span>
      </p>
      <p>
        {cardText.heat}: <strong>{formatPower(r.heatKw, units)}</strong>
      </p>
      <p className={styles.fuel}>
        {cardText.fuel}: <strong>{formatFuel(r.fuelL100km, r.fuelLph, units)}</strong>
      </p>
      {/* No control for a gearbox without a lock-up clutch (the 1973 TH350). */}
      {view.truck.lockup && (
        <Segmented
          name="lockup"
          label={cardText.lockup}
          options={LOCKUP_MODES.map((m) => ({ value: m, label: cardText.lockupModes[m] }))}
          value={inputs.lockup}
          onChange={props.onLockup}
        />
      )}
      <details className={styles.details}>
        <summary>{cardText.advancedSummary}</summary>
        <dl className={styles.advanced}>
          <dt>{cardText.advanced.speedRatio}</dt>
          <dd>{r.converter.speedRatio.toFixed(2)}</dd>
          <dt>{cardText.advanced.torqueRatio}</dt>
          <dd>{r.converter.torqueRatio.toFixed(2)} ×</dd>
          <dt>{cardText.advanced.efficiency}</dt>
          <dd>{Math.round(r.converter.efficiency * 100)}%</dd>
          <dt>{cardText.advanced.turbine}</dt>
          <dd>{rpm(r.turbineRpm)} rpm</dd>
          <dt>{cardText.advanced.output}</dt>
          <dd>{rpm(r.outputRpm)} rpm</dd>
          <dt>{cardText.advanced.engine}</dt>
          <dd>{formatPower(r.engineKw, units)}</dd>
          <dt>{cardText.advanced.fuelRate}</dt>
          <dd>{formatFuelRate(r.fuelLph, units)}</dd>
        </dl>
        <p className={styles.advancedNote}>{cardText.fuelNote(formatOfficialMpg(view.fuelTarget.usMpg, units), view.fuelTarget.official)}</p>
      </details>
      <p className={styles.cardNote}>{view.note}</p>
    </div>
  )
}
