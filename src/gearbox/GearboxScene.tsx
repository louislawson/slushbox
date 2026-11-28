import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { DoubleSide, Group, LatheGeometry, Vector2 } from 'three'
import type { PartId } from '../content/parts'
import type { DriveReadout } from '../sim/drivetrain'
import { colors } from '../theme'
import { FlowArrows } from './FlowArrows'
import { FitCamera } from '../three/FitCamera'
import { PlanetarySet } from '../three/PlanetarySet'
import type { PlanetarySpeeds } from '../three/PlanetarySet'
import { LabelProjector } from '../three/labels'
import type { LabelRegistry, LabelSpec } from '../three/labelTypes'
import type { OrbitControlsHandle } from '../three/orbitControls'
import { X } from './layout'

/** Real rpm is far too fast to watch: everything on screen turns at 1/50 speed (1/120 with reduced motion). */
const SLOW_MOTION = 1 / 50
const SLOW_MOTION_REDUCED = 1 / 120
const RPM_TO_RAD = (2 * Math.PI) / 60

/** 4L60-E tooth counts (TRANSMISSION_DATA.md); planet counts assume standard gears. */
const INPUT_SET = { sun: 34, planet: 18 }
const REACTION_SET = { sun: 34, planet: 22 }


export interface GearboxSceneProps {
  readout: DriveReadout
  lockupEngaged: boolean
  /** Which gearsets carry load right now (others fade back). */
  loaded: { input: boolean; reaction: boolean }
  reducedMotion: boolean
  controlsRef: RefObject<OrbitControlsHandle | null>
  labels: LabelSpec[]
  labelRegistry: LabelRegistry
  /** Called with the part clicked, or null when the empty background is clicked. */
  onSelect: (id: PartId | null) => void
  /** Pixels covered on the right (the open panel), so labels stay out from under it. */
  labelInsetRight?: number
}

/**
 * The whole 4L60-E laid out along one shaft: torque converter, clutches,
 * band and both planetary sets. Every part turns at the speed the drivetrain
 * simulation gives it (slowed right down so you can follow it).
 */
export function GearboxScene(props: GearboxSceneProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [-6, 5, 16], fov: 35 }}
      aria-label="3D view of a 4L60-E automatic gearbox. Click a part to find out what it does."
      onPointerMissed={(e) => {
        if (e.type === 'click') props.onSelect(null)
      }}
    >
      <color attach="background" args={[colors.backdrop]} />
      <hemisphereLight args={['#ffffff', colors.rim, 1.6]} />
      <directionalLight position={[2, 8, 9]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 6, -6, 0.1, 40]} />
      </directionalLight>
      <Gearbox {...props} />
      <LabelProjector labels={props.labels} registry={props.labelRegistry} insetRight={props.labelInsetRight} />
      <mesh position={[0, -2.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.1} />
      </mesh>
      <FitCamera
        controlsRef={props.controlsRef}
        radius={4.45}
        direction={[-0.95, 0.5, 1]}
        target={[-2.35, 0, 0]}
        narrow={{ direction: [-1.1, 0.65, 1], target: [-1.5, 0, 0], radius: 6.2 }}
      />
      <OrbitControls
        makeDefault
        ref={props.controlsRef}
        enablePan={false}
        minAzimuthAngle={-1.45}
        maxAzimuthAngle={0.3}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 + 0.15}
      />
    </Canvas>
  )
}

function Gearbox({ readout, lockupEngaged, loaded, reducedMotion, onSelect }: GearboxSceneProps) {
  const pick = (id: PartId, children: ReactNode) => (
    <Pick id={id} onSelect={onSelect}>
      {children}
    </Pick>
  )
  const k = RPM_TO_RAD * (reducedMotion ? SLOW_MOTION_REDUCED : SLOW_MOTION)
  const sh = readout.shafts
  const engaged = new Set(readout.engaged)
  const engineVis = readout.engineRpm * k
  const turbineVis = readout.turbineRpm * k
  const statorVis = readout.converter.statorLocked ? 0 : turbineVis * 0.9

  const planetary = (sunRpm: number, ringRpm: number, carrierRpm: number, s: number, p: number): PlanetarySpeeds => ({
    sun: sunRpm * k,
    ring: ringRpm * k,
    carrier: carrierRpm * k,
    planetSpin: (-(sunRpm - carrierRpm) * s * k) / p,
  })
  // Input set: sun = Si, ring = Rc, carrier = output. Reaction set: sun = Sr, ring = output, carrier = Rc.
  const inputSpeeds = planetary(sh.Si, sh.Rc, sh.output, INPUT_SET.sun, INPUT_SET.planet)
  const reactionSpeeds = planetary(sh.Sr, sh.output, sh.Rc, REACTION_SET.sun, REACTION_SET.planet)


  return (
    <group>
      {/* Shafts: input from the converter's turbine to the gearsets, output to the wheels. */}
      {pick(
        'shafts',
        <>
          <Shaft from={X.converter} to={X.reactionSet} radius={0.09} />
          <Shaft from={X.reactionSet} to={X.outputEnd} radius={0.13} />
        </>,
      )}

      <Converter
        x={X.converter}
        impeller={engineVis}
        turbine={turbineVis}
        stator={statorVis}
        vortex={lockupEngaged ? 0 : Math.max(0, engineVis - Math.max(0, turbineVis)) * 0.55}
        rotary={(engineVis + Math.max(0, turbineVis)) / 2}
        onSelect={onSelect}
      />
      {pick('lockup', <ClutchPack x={X.lockup} inner={0.35} outer={1.35} plates={1} engaged={lockupEngaged} releasedAsRim />)}

      {pick('forward', <ClutchPack x={X.forward} inner={0.3} outer={0.75} engaged={engaged.has('forward')} />)}
      {pick('clutch34', <ClutchPack x={X.clutch34} inner={0.3} outer={0.95} engaged={engaged.has('clutch34')} />)}
      {pick('reverseInput', <ClutchPack x={X.reverseInput} inner={0.3} outer={1.15} engaged={engaged.has('reverseInput')} />)}

      {/* Reaction sun shell (drum) with the 2-4 band wrapped round it. */}
      <Pick id="band24" onSelect={onSelect}>
        <Spinning x={X.drum} speed={sh.Sr * k}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.7, 48, 1, true]} />
          <meshStandardMaterial color={colors.sun} roughness={0.75} side={DoubleSide} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 0.96 * Math.cos((i * Math.PI) / 3), 0.96 * Math.sin((i * Math.PI) / 3)]}>
            <boxGeometry args={[0.5, 0.06, 0.12]} />
            <meshStandardMaterial color={colors.ink} roughness={0.7} />
          </mesh>
        ))}
      </Spinning>
        <Band x={X.drum} engaged={engaged.has('band24')} />
      </Pick>

      {pick(
        'inputSet',
        <group position={[X.inputSet, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <PlanetarySet {...INPUT_SET} ringPitchRadius={1.05} speeds={inputSpeeds} playing dim={!loaded.input} />
        </group>,
      )}

      {pick(
        'reactionSet',
        <group position={[X.reactionSet, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <PlanetarySet {...REACTION_SET} ringPitchRadius={1.17} speeds={reactionSpeeds} playing dim={!loaded.reaction} />
        </group>,
      )}

      {pick('loRoller', <ClutchPack x={X.loRoller} inner={0.4} outer={0.9} plates={1} engaged={engaged.has('loRoller')} />)}
      {pick('loRev', <ClutchPack x={X.loRev} inner={0.4} outer={1.2} engaged={engaged.has('loRev')} />)}
    </group>
  )
}

/**
 * Makes everything inside clickable as one part. Ignores drags (orbiting the
 * camera) and shows a pointer cursor on hover.
 */
function Pick({ id, onSelect, children }: { id: PartId; onSelect: (id: PartId) => void; children: ReactNode }) {
  return (
    <group
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        if (e.delta <= 4) onSelect(id)
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      {children}
    </group>
  )
}

/** A group that spins about the shaft (x axis) at `speed` radians per second. */
function Spinning({ x, speed, children }: { x: number; speed: number; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x += speed * Math.min(delta, 0.1)
  })
  return (
    <group ref={ref} position={[x, 0, 0]}>
      {children}
    </group>
  )
}

function Shaft({ from, to, radius }: { from: number; to: number; radius: number }) {
  return (
    <mesh position={[(from + to) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[radius, radius, to - from, 24]} />
      <meshStandardMaterial color={colors.metal} roughness={0.6} />
    </mesh>
  )
}

/**
 * The torque converter, cut open: a faint fixed shell, the engine-driven
 * impeller vanes, the turbine vanes that drive the gearbox, and the stator in
 * between on its one-way clutch, with the oil shown as flow arrows.
 */
function Converter(props: {
  x: number
  impeller: number
  turbine: number
  stator: number
  vortex: number
  rotary: number
  onSelect: (id: PartId | null) => void
}) {
  const { x, impeller, turbine, stator, onSelect } = props
  const R = 1.15 // centre of the doughnut's cross-section
  const r = 0.55 // radius of the cross-section
  const shell = useMemo(() => {
    const pts: Vector2[] = []
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2
      pts.push(new Vector2(R + r * Math.cos(t), r * Math.sin(t)))
    }
    return new LatheGeometry(pts, 64, Math.PI / 2, Math.PI) // the half facing away from the camera, so you can see inside
  }, [])
  const vanes = (count: number, side: -1 | 1, color: string) =>
    Array.from({ length: count }, (_, i) => {
      const phi = (i * 2 * Math.PI) / count
      return (
        <mesh key={i} position={[(side * r) / 2, R * Math.cos(phi), R * Math.sin(phi)]} rotation={[phi, 0, 0]} castShadow>
          <boxGeometry args={[r * 0.7, r * 1.05, 0.03]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      )
    })

  return (
    <group position={[x, 0, 0]}>
      <Pick id="converter" onSelect={onSelect}>
        <mesh geometry={shell} rotation={[0, 0, -Math.PI / 2]} receiveShadow>
        <meshStandardMaterial color={colors.converter} roughness={0.85} side={DoubleSide} />
      </mesh>
        <FlowArrows R={R} rho={r * 0.6} vortexRate={props.vortex} rotaryRate={props.rotary} />
      </Pick>
      <Pick id="impeller" onSelect={onSelect}>
        <Spinning x={0} speed={impeller}>
          {vanes(12, -1, colors.impeller)}
        </Spinning>
      </Pick>
      <Pick id="turbine" onSelect={onSelect}>
        <Spinning x={0} speed={turbine}>
          {vanes(12, 1, colors.turbine)}
        </Spinning>
      </Pick>
      <Pick id="stator" onSelect={onSelect}>
      <Spinning x={0} speed={stator}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.5, 0.5, 0.18, 32]} />
          <meshStandardMaterial color={colors.metal} roughness={0.6} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const phi = (i * 2 * Math.PI) / 10
          return (
            <mesh key={i} position={[0, 0.68 * Math.cos(phi), 0.68 * Math.sin(phi)]} rotation={[phi + 0.5, 0, 0]}>
              <boxGeometry args={[0.16, 0.36, 0.05]} />
              <meshStandardMaterial color={colors.metal} roughness={0.6} />
            </mesh>
          )
        })}
      </Spinning>
      </Pick>
    </group>
  )
}

/** A stack of clutch plates round the shaft: solid ink when clamped (applied), a pale ghost when released. */
function ClutchPack(props: {
  x: number
  inner: number
  outer: number
  engaged: boolean
  plates?: number
  /** Draw a released clutch as a thin outline rim instead of a pale plate (for big plates that would hide what's behind). */
  releasedAsRim?: boolean
}) {
  const { x, inner, outer, engaged, plates = 3, releasedAsRim = false } = props
  const gap = engaged ? 0.09 : 0.15 // plates squeeze together when the clutch applies
  // A flat washer with real thickness: a thin rectangle spun round the shaft.
  const plate = useMemo(() => {
    const t = 0.055
    const pts = [
      new Vector2(inner, -t / 2),
      new Vector2(outer, -t / 2),
      new Vector2(outer, t / 2),
      new Vector2(inner, t / 2),
      new Vector2(inner, -t / 2),
    ]
    return new LatheGeometry(pts, 48)
  }, [inner, outer])
  useEffect(() => () => plate.dispose(), [plate])
  if (releasedAsRim && !engaged) {
    return (
      <mesh position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[outer, 0.035, 8, 64]} />
        <meshStandardMaterial color={colors.rim} roughness={0.7} />
      </mesh>
    )
  }
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: plates }, (_, i) => (
        <mesh key={i} geometry={plate} position={[(i - (plates - 1) / 2) * gap, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <meshStandardMaterial
            color={engaged ? colors.ink : colors.released}
            roughness={0.7}
            side={DoubleSide}
            transparent
            opacity={engaged ? 1 : 0.55}
          />
        </mesh>
      ))}
    </group>
  )
}

/** The 2-4 band: a strap round the drum, pulled tight in ink when applied, loose and pale when released. */
function Band({ x, engaged }: { x: number; engaged: boolean }) {
  return (
    <mesh position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0.4]}>
      <torusGeometry args={[engaged ? 1.02 : 1.12, 0.06, 12, 64, Math.PI * 1.85]} />
      <meshStandardMaterial
        color={engaged ? colors.ink : colors.released}
        roughness={0.6}
        transparent
        opacity={engaged ? 1 : 0.6}
      />
    </mesh>
  )
}
