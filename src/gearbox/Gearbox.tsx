import { useMemo, useRef, useState } from 'react'
import { cardText, controlText, phaseLines, representativeNote } from '../content/gearbox'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { DriveInputs, DriveReadout, LockupMode, Selector } from '../sim/drivetrain'
import { solveTorques } from '../sim/solver'
import { gm4l60e } from '../sim/transmissions/gm4l60e'
import { useLabelRegistry } from '../three/labelTypes'
import { LabelLayer } from '../three/labels'
import type { OrbitControlsHandle } from '../three/orbitControls'
import { Segmented } from '../ui/Segmented'
import styles from './Gearbox.module.css'
import { GearboxScene } from './GearboxScene'
import { gearboxLabels } from './layout'
import { useDriveSim } from './useDriveSim'

const SELECTORS: ReadonlyArray<{ value: Selector; label: string }> = [
  { value: 'P', label: 'P' },
  { value: 'R', label: 'R' },
  { value: 'N', label: 'N' },
  { value: 'D', label: 'D' },
]
const LOCKUP_MODES: LockupMode[] = ['auto', 'on', 'off']
const rpm = (n: number) => Math.round(n).toLocaleString('en-GB')

/** The full 4L60-E scene: the 3D gearbox, the gear card and the control cluster. */
export function Gearbox() {
  const [inputs, setInputs] = useState<DriveInputs>({ throttle: 0, brake: 1, selector: 'D', lockup: 'auto' })
  const { state, readout } = useDriveSim(inputs)
  const reducedMotion = useReducedMotion()
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const labelRegistry = useLabelRegistry()
  const set = (patch: Partial<DriveInputs>) => setInputs((prev) => ({ ...prev, ...patch }))

  const engagedKey = readout.engaged.join(',')
  const loaded = useMemo(() => {
    const t = solveTorques(gm4l60e, engagedKey ? engagedKey.split(',') : [])
    const busy = (id: string) => t.determined && Math.abs(t.gearsetLoad[id] ?? 0) > 1e-9
    return { input: busy('input'), reaction: busy('reaction') }
  }, [engagedKey])
  const labels = useMemo(
    () => gearboxLabels(engagedKey ? engagedKey.split(',') : [], state.lockupEngaged),
    [engagedKey, state.lockupEngaged],
  )

  return (
    <div className={styles.layout}>
      <section className={styles.stage} aria-label="Gearbox">
        <div className={styles.canvasWrap}>
          <GearboxScene
            readout={readout}
            lockupEngaged={state.lockupEngaged}
            loaded={loaded}
            reducedMotion={reducedMotion}
            controlsRef={controlsRef}
            labels={labels}
            labelRegistry={labelRegistry}
          />
          <LabelLayer
            labels={labels}
            registry={labelRegistry}
            className={styles.labelLayer}
            labelClass={styles.tag}
            strongClass={styles.tagApplied}
          />
          <button type="button" className={styles.resetView} onClick={() => controlsRef.current?.reset()}>
            {controlText.resetView}
          </button>
        </div>
        <GearCard readout={readout} inputs={inputs} onLockup={(lockup) => set({ lockup })} />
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
            {controlText.throttle} <strong>{Math.round(inputs.throttle * 100)}%</strong>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(inputs.throttle * 100)}
            style={{ ['--fill' as string]: `${inputs.throttle * 100}%` }}
            onChange={(e) => set({ throttle: Number(e.target.value) / 100 })}
          />
        </label>

        <Segmented
          name="selector"
          label={controlText.selector}
          hideLabel
          size="large"
          options={SELECTORS}
          value={inputs.selector}
          onChange={(selector) => set({ selector })}
        />
      </div>

      <p className={styles.note}>{representativeNote}</p>
    </div>
  )
}

/** Top-left card: gear, engine speed, road speed, what the converter is doing, and the lock-up control. */
function GearCard(props: { readout: DriveReadout; inputs: DriveInputs; onLockup: (mode: LockupMode) => void }) {
  const { readout: r, inputs } = props
  const gear = r.gearLabel === 'P' || r.gearLabel === 'R' || r.gearLabel === 'N' ? r.gearLabel : `D · ${r.gearLabel}`
  const waiting = inputs.selector !== r.gearLabel && inputs.selector !== 'D'
  return (
    <div className={styles.card}>
      <p className={styles.gear} aria-live="polite">
        {gear}
      </p>
      {waiting && <p className={styles.waiting}>{cardText.waitingFor(inputs.selector)}</p>}
      <p className={styles.figures}>
        {rpm(r.engineRpm)} rpm · {Math.abs(r.speedKmh).toFixed(0)} km/h ({Math.abs(r.speedMph).toFixed(0)} mph)
      </p>
      <p className={styles.phase}>
        <span className={styles.phaseName}>
          {cardText.converter}: {r.phase}
        </span>
        <span className={styles.phaseLine}>{phaseLines[r.phase]}</span>
      </p>
      <p className={styles.heat}>
        {cardText.heat}: <strong>{r.heatKw.toFixed(1)} kW</strong>
      </p>
      <Segmented
        name="lockup"
        label={cardText.lockup}
        options={LOCKUP_MODES.map((m) => ({ value: m, label: cardText.lockupModes[m] }))}
        value={inputs.lockup}
        onChange={props.onLockup}
      />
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
        </dl>
      </details>
    </div>
  )
}
