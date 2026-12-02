import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Color, DoubleSide, Group, LatheGeometry, Mesh, MeshStandardMaterial, Vector2 } from 'three'
import type { PartId } from '../content/parts'
import type { DriveReadout } from '../sim/drivetrain'
import { HANDOVER_S } from '../sim/handover'
import { colors } from '../theme'
import { FlowArrows } from './FlowArrows'
import { CameraFocus } from '../three/CameraFocus'
import { FitCamera } from '../three/FitCamera'
import { LabelProjector } from '../three/labels'
import type { LabelRegistry, LabelSpec } from '../three/labelTypes'
import type { OrbitControlsHandle } from '../three/orbitControls'

/**
 * Pieces shared by both gearbox scenes (4-speed and 8-speed): the canvas with
 * its lights, floor and camera, and the converter, clutch, band and shaft parts.
 */

/** What both gearbox scenes are given. */
export interface GearboxSceneProps {
  readout: DriveReadout
  lockupEngaged: boolean
  /** Which gearsets carry load right now, by gearset id (others fade back). */
  loaded: Record<string, boolean>
  reducedMotion: boolean
  controlsRef: RefObject<OrbitControlsHandle | null>
  labels: LabelSpec[]
  labelRegistry: LabelRegistry
  /** Called with the part clicked, or null when the empty background is clicked. */
  onSelect: (id: PartId | null) => void
  /** Pixels covered on the right (the open panel), so labels stay out from under it. */
  labelInsetRight?: number
  /** Point the camera glides to (a selected part), or null for the normal view. */
  focus: [number, number, number] | null
  /** Changes when Reset view is pressed: glide back to the normal view. */
  resetKey: number
  /** How fast truck time runs right now: below 1 while a slow-motion shift plays out. */
  timeScale: number
}

/** Truck time's current rate, for parts that animate by themselves (the clutch and band fades). */
const SceneTime = createContext<RefObject<number>>({ current: 1 })

/** The canvas, lights, floor, labels and camera; the gearbox itself goes in as children. */
export function SceneFrame(
  props: GearboxSceneProps & {
    ariaLabel: string
    camera: { radius: number; target: [number, number, number]; narrow: { target: [number, number, number]; radius: number } }
    children: ReactNode
  },
) {
  const timeScale = useRef(props.timeScale)
  useEffect(() => {
    timeScale.current = props.timeScale
  }, [props.timeScale])
  return (
    <Canvas
      shadows
      camera={{ position: [-6, 5, 16], fov: 35 }}
      aria-label={props.ariaLabel}
      onPointerMissed={(e) => {
        if (e.type === 'click') props.onSelect(null)
      }}
    >
      <color attach="background" args={[colors.backdrop]} />
      <hemisphereLight args={['#ffffff', colors.rim, 1.6]} />
      <directionalLight position={[2, 8, 9]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 6, -6, 0.1, 40]} />
      </directionalLight>
      <SceneTime.Provider value={timeScale}>{props.children}</SceneTime.Provider>
      <LabelProjector labels={props.labels} registry={props.labelRegistry} insetRight={props.labelInsetRight} />
      <mesh position={[0, -2.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.1} />
      </mesh>
      <FitCamera
        controlsRef={props.controlsRef}
        radius={props.camera.radius}
        direction={[-0.95, 0.5, 1]}
        target={props.camera.target}
        narrow={{ direction: [-1.1, 0.65, 1], target: props.camera.narrow.target, radius: props.camera.narrow.radius }}
      />
      <CameraFocus controlsRef={props.controlsRef} focus={props.focus} resetKey={props.resetKey} instant={props.reducedMotion} />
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

/**
 * Makes everything inside clickable as one part. Ignores drags (orbiting the
 * camera) and shows a pointer cursor on hover.
 */
export function Pick({ id, onSelect, children }: { id: PartId; onSelect: (id: PartId) => void; children: ReactNode }) {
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
export function Spinning({ x, speed, children }: { x: number; speed: number; children: ReactNode }) {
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

export function Shaft({ from, to, radius }: { from: number; to: number; radius: number }) {
  return (
    <mesh position={[(from + to) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[radius, radius, to - from, 24]} />
      <meshStandardMaterial color={colors.metal} roughness={0.6} />
    </mesh>
  )
}

/**
 * The torque converter, cut open, with its lock-up clutch in front (left out
 * when `lockupX` is, for a converter without one): a fixed
 * shell, the engine-driven impeller vanes, the turbine vanes that drive the
 * gearbox, and the stator in between on its one-way clutch, with the oil
 * shown as flow arrows. Speeds come from the readout.
 */
export function ConverterWithLockup(props: {
  x: number
  lockupX?: number
  readout: DriveReadout
  lockupEngaged: boolean
  k: number
  onSelect: (id: PartId | null) => void
}) {
  const { readout, lockupEngaged, k, onSelect } = props
  const engineVis = readout.engineRpm * k
  const turbineVis = readout.turbineRpm * k
  return (
    <>
      <Converter
        x={props.x}
        impeller={engineVis}
        turbine={turbineVis}
        stator={readout.converter.statorLocked ? 0 : turbineVis * 0.9}
        vortex={lockupEngaged ? 0 : Math.max(0, engineVis - Math.max(0, turbineVis)) * 0.55}
        rotary={(engineVis + Math.max(0, turbineVis)) / 2}
        onSelect={onSelect}
      />
      {props.lockupX !== undefined && (
        <Pick id="lockup" onSelect={onSelect}>
          <ClutchPack x={props.lockupX} inner={0.35} outer={1.35} plates={1} engaged={lockupEngaged} releasedAsRim />
        </Pick>
      )}
    </>
  )
}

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

const INK = new Color(colors.ink)
const RELEASED = new Color(colors.released)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * How applied a part looks, from 0 (released) to 1 (applied), easing towards
 * `engaged` over one handover (HANDOVER_S of truck time), so every shift
 * shows one element fading out as the next fades in. Calls `draw` every frame.
 */
function useFade(engaged: boolean, draw: (amount: number) => void) {
  const time = useContext(SceneTime)
  const amount = useRef(engaged ? 1 : 0)
  useFrame((_, delta) => {
    const step = (Math.min(delta, 0.1) * (time.current ?? 1)) / HANDOVER_S
    const target = engaged ? 1 : 0
    amount.current = target > amount.current ? Math.min(target, amount.current + step) : Math.max(target, amount.current - step)
    draw(amount.current)
  })
}

/**
 * A stack of clutch plates round the shaft: solid ink when clamped (applied),
 * a pale ghost when released, fading between the two at a shift.
 */
export function ClutchPack(props: {
  x: number
  inner: number
  outer: number
  engaged: boolean
  plates?: number
  /** Draw a released clutch as a thin outline rim instead of a pale plate (for big plates that would hide what's behind). */
  releasedAsRim?: boolean
}) {
  const { x, inner, outer, engaged, plates = 3, releasedAsRim = false } = props
  // Drawn once at the starting state; the fade moves, squeezes and recolours the plates each frame after that.
  const [start] = useState(engaged)
  const meshes = useRef<Array<Mesh | null>>([])
  useFade(engaged, (a) => {
    const gap = lerp(0.15, 0.09, a) // plates squeeze together as the clutch applies
    meshes.current.forEach((m, i) => {
      if (!m) return
      m.position.x = (i - (plates - 1) / 2) * gap
      const mat = m.material as MeshStandardMaterial
      mat.color.lerpColors(RELEASED, INK, a)
      mat.opacity = lerp(0.55, 1, a)
    })
  })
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
        <mesh
          key={i}
          ref={(m) => {
            meshes.current[i] = m
          }}
          geometry={plate}
          position={[(i - (plates - 1) / 2) * (start ? 0.09 : 0.15), 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={start ? colors.ink : colors.released}
            roughness={0.7}
            side={DoubleSide}
            transparent
            opacity={start ? 1 : 0.55}
          />
        </mesh>
      ))}
    </group>
  )
}

/** A band: a strap round a drum, pulled tight in ink when applied, loose and pale when released, fading between at a shift. */
export function Band({ x, engaged }: { x: number; engaged: boolean }) {
  const [start] = useState(engaged)
  const ref = useRef<Mesh>(null)
  useFade(engaged, (a) => {
    const m = ref.current
    if (!m) return
    const s = lerp(1, 1.02 / 1.12, a) // pulls in from 1.12 to 1.02 round the drum
    m.scale.set(s, s, 1)
    const mat = m.material as MeshStandardMaterial
    mat.color.lerpColors(RELEASED, INK, a)
    mat.opacity = lerp(0.6, 1, a)
  })
  const s0 = start ? 1.02 / 1.12 : 1
  return (
    <mesh ref={ref} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0.4]} scale={[s0, s0, 1]}>
      <torusGeometry args={[1.12, 0.06, 12, 64, Math.PI * 1.85]} />
      <meshStandardMaterial color={start ? colors.ink : colors.released} roughness={0.6} transparent opacity={start ? 1 : 0.6} />
    </mesh>
  )
}
