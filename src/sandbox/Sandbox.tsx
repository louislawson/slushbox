import { useMemo, useRef, useState } from 'react'
import {
  advanced,
  noOutputMessage,
  partHints,
  partNames,
  ratioKinds,
  roleNames,
  statusMessages,
  thingsToTry,
} from '../content/sandbox'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { PRESETS, describeRatio, solveSandbox } from '../sim/sandbox'
import type { Role, Roles } from '../sim/sandbox'
import type { Member } from '../sim/types'
import { GearsetScene } from './GearsetScene'
import type { OrbitControlsHandle } from './GearsetScene'
import styles from './Sandbox.module.css'

const MEMBERS: Member[] = ['sun', 'carrier', 'ring']
const ROLES: Role[] = ['drive', 'hold', 'free', 'output']
const SUN_RANGE = [12, 48] as const
const PLANET_RANGE = [9, 30] as const

export function Sandbox() {
  const [sun, setSun] = useState<number>(PRESETS.inputSet.sun)
  const [planet, setPlanet] = useState<number>(PRESETS.inputSet.planet)
  const [roles, setRoles] = useState<Roles>({ sun: 'drive', carrier: 'output', ring: 'hold' })
  const [playing, setPlaying] = useState(true)
  const reducedMotion = useReducedMotion()
  const controlsRef = useRef<OrbitControlsHandle | null>(null)

  const result = useMemo(() => solveSandbox({ sun, planet, roles }), [sun, planet, roles])

  const setRole = (member: Member, role: Role) =>
    setRoles((prev) => {
      const next = { ...prev, [member]: role }
      // Only one output at a time: picking a new one frees the old one.
      if (role === 'output') for (const m of MEMBERS) if (m !== member && next[m] === 'output') next[m] = 'free'
      return next
    })

  return (
    <div className={styles.layout}>
      <section className={styles.stage} aria-label="Gearset">
        <div className={styles.canvasWrap}>
          <GearsetScene
          sun={sun}
          planet={planet}
          speeds={result.speeds}
          planetSpin={result.planetSpin}
          playing={playing}
          inputSpeed={reducedMotion ? 0.25 : 0.7}
          controlsRef={controlsRef}
          />
        </div>
        <ResultCard result={result} />
        <div className={styles.viewButtons}>
          <button type="button" className={styles.pill} onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className={styles.pill} onClick={() => controlsRef.current?.reset()}>
            Reset view
          </button>
        </div>
      </section>

      <aside className={styles.panel}>
        <h1 className={styles.panelTitle}>Planetary sandbox</h1>
        <p className={styles.intro}>
          One planetary gearset, the heart of every automatic. Drive one part, hold another, and see what the third
          does.
        </p>

        {MEMBERS.map((m) => (
          <fieldset key={m} className={styles.part}>
            <legend className={styles.partLegend}>
              <span className={`${styles.dot} ${styles[m]}`} aria-hidden="true" />
              {partNames[m]}
            </legend>
            <p className={styles.hint}>{partHints[m]}</p>
            <div className={styles.segmented}>
              {ROLES.map((role) => (
                <label key={role} className={styles.segment}>
                  <input
                    type="radio"
                    name={`role-${m}`}
                    value={role}
                    checked={roles[m] === role}
                    onChange={() => setRole(m, role)}
                  />
                  <span>{roleNames[role]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className={styles.teeth}>
          <h2 className={styles.subTitle}>Teeth</h2>
          <TeethSlider label="Sun" value={sun} range={SUN_RANGE} onChange={setSun} />
          <TeethSlider label="Planets" value={planet} range={PLANET_RANGE} onChange={setPlanet} />
          <p className={styles.ringTeeth}>
            Ring: <strong>{result.ring}</strong> teeth (sun + 2 × planet, so everything fits)
          </p>
          <div className={styles.presets}>
            {Object.values(PRESETS).map((p) => (
              <button
                key={p.label}
                type="button"
                className={styles.pill}
                onClick={() => {
                  setSun(p.sun)
                  setPlanet(p.planet)
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <details className={styles.details} open>
          <summary>Things to try</summary>
          <ul>
            {thingsToTry.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>

        <details className={styles.details}>
          <summary>{advanced.summary}</summary>
          <p>{advanced.intro}</p>
          <p className={styles.equation}>{advanced.equation}</p>
          <p>{advanced.explain}</p>
          {result.speeds && (
            <table className={styles.speeds}>
              <caption>Speeds right now (input = 1)</caption>
              <tbody>
                {MEMBERS.map((m) => (
                  <tr key={m}>
                    <th scope="row">{partNames[m]}</th>
                    <td>{result.speeds![m].toFixed(3)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Planets (spin on their pins)</th>
                  <td>{result.planetSpin!.toFixed(3)}</td>
                </tr>
              </tbody>
            </table>
          )}
          <p className={styles.small}>{advanced.representative}</p>
        </details>
      </aside>
    </div>
  )
}

function ResultCard({ result }: { result: ReturnType<typeof solveSandbox> }) {
  let body
  if (result.status !== 'ok') {
    body = <p className={styles.resultMessage}>{statusMessages[result.status]}</p>
  } else if (result.ratio === null) {
    body = <p className={styles.resultMessage}>{noOutputMessage}</p>
  } else {
    const kind = ratioKinds[describeRatio(result.ratio)]
    body = (
      <>
        <p className={styles.ratio}>
          {result.ratio.toFixed(2)}
          <span className={styles.ratioUnit}> : 1</span>
        </p>
        <p className={styles.kind}>{kind.title}</p>
        <p className={styles.resultMessage}>{kind.body}</p>
      </>
    )
  }
  return (
    <div className={styles.resultCard} aria-live="polite">
      {body}
    </div>
  )
}

function TeethSlider(props: {
  label: string
  value: number
  range: readonly [number, number]
  onChange: (v: number) => void
}) {
  const id = `teeth-${props.label.toLowerCase()}`
  return (
    <div className={styles.slider}>
      <label htmlFor={id}>
        {props.label} <strong>{props.value}</strong>
      </label>
      <input
        id={id}
        type="range"
        min={props.range[0]}
        max={props.range[1]}
        step={1}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </div>
  )
}
