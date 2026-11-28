import { useMemo, useRef, useState } from 'react'
import { representativeNote } from '../content/gearbox'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { DriveInputs, LockupMode, Selector } from '../sim/drivetrain'
import { solveTorques } from '../sim/solver'
import { gm4l60e } from '../sim/transmissions/gm4l60e'
import { useLabelRegistry } from '../three/labelTypes'
import { LabelLayer } from '../three/labels'
import type { OrbitControlsHandle } from '../three/orbitControls'
import styles from './Gearbox.module.css'
import { GearboxScene } from './GearboxScene'
import { gearboxLabels } from './layout'
import { useDriveSim } from './useDriveSim'

const SELECTORS: Selector[] = ['P', 'R', 'N', 'D']

/**
 * The full 4L60-E scene. Controls here are provisional (step 2b); step 2c
 * turns them into the brief's control cluster and gear card.
 */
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
      </div>

      <div className={styles.readout} aria-live="polite">
        <p className={styles.gear}>{inputs.selector === 'D' ? `D · ${readout.gearLabel}` : readout.gearLabel}</p>
        <p>{Math.round(readout.engineRpm)} rpm</p>
        <p>
          {Math.abs(readout.speedKmh).toFixed(0)} km/h ({Math.abs(readout.speedMph).toFixed(0)} mph)
        </p>
        <p>Converter: {readout.phase}</p>
        <p>Heat in the oil: {readout.heatKw.toFixed(1)} kW</p>
      </div>

      <div className={styles.controls}>
        <label className={styles.throttle}>
          Throttle <strong>{Math.round(inputs.throttle * 100)}%</strong>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(inputs.throttle * 100)}
            onChange={(e) => set({ throttle: Number(e.target.value) / 100 })}
          />
        </label>
        <button type="button" aria-pressed={inputs.brake > 0} onClick={() => set({ brake: inputs.brake > 0 ? 0 : 1 })}>
          Brake {inputs.brake > 0 ? 'on' : 'off'}
        </button>
        <div role="radiogroup" aria-label="Gear selector" className={styles.selector}>
          {SELECTORS.map((sel) => (
            <label key={sel}>
              <input type="radio" name="selector" checked={inputs.selector === sel} onChange={() => set({ selector: sel })} />
              <span>{sel}</span>
            </label>
          ))}
        </div>
        <label>
          Lock-up{' '}
          <select value={inputs.lockup} onChange={(e) => set({ lockup: e.target.value as LockupMode })}>
            <option value="auto">auto</option>
            <option value="on">on</option>
            <option value="off">off</option>
          </select>
        </label>
        <button type="button" onClick={() => controlsRef.current?.reset()}>
          Reset view
        </button>
      </div>

      <p className={styles.note}>{representativeNote}</p>
    </div>
  )
}
