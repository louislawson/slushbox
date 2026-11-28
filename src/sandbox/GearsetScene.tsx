import { Html, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { ComponentRef, RefObject } from 'react'
import { ExtrudeGeometry, Group, MathUtils, PerspectiveCamera } from 'three'
import type { Shape } from 'three'
import { planetCount, ringTeeth } from '../sim/sandbox'
import type { Member } from '../sim/types'
import { colors } from '../theme'
import { externalGearShape, meshAngles, ringGearShape } from '../three/gearShapes'
import styles from './Sandbox.module.css'

export type OrbitControlsHandle = ComponentRef<typeof OrbitControls>

export interface GearsetSceneProps {
  sun: number
  planet: number
  /** Part speeds relative to the input, or null when nothing should move. */
  speeds: Record<Member, number> | null
  /** Planet spin relative to the carrier. */
  planetSpin: number | null
  playing: boolean
  /** Input speed on screen, in radians per second (deliberately slow). */
  inputSpeed: number
  controlsRef: RefObject<OrbitControlsHandle | null>
}

/**
 * The 3D view: one planetary gearset seen along its shaft, in soft matte
 * "model kit" materials. The whole scene is drawn with React Three Fiber,
 * which lets three.js objects be written as React components.
 */
export function GearsetScene(props: GearsetSceneProps) {
  return (
    <Canvas shadows camera={{ position: [0, 1.4, 8.5], fov: 35 }} aria-label="3D view of a planetary gearset">
      <color attach="background" args={[colors.backdrop]} />
      {/* Soft studio light: a sky/ground fill plus one key light that casts soft shadows. */}
      <hemisphereLight args={['#ffffff', '#b9b4ab', 1.6]} />
      <directionalLight position={[3, 5, 7]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6} />
      <Gearset {...props} />
      {/* A wall behind the gears that only shows the shadow they cast. */}
      <mesh position={[0, 0, -0.8]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.12} />
      </mesh>
      <FitCamera controlsRef={props.controlsRef} />
      <OrbitControls
        makeDefault
        ref={props.controlsRef}
        enablePan={false}
        minDistance={5}
        minAzimuthAngle={-0.9}
        maxAzimuthAngle={0.9}
        minPolarAngle={Math.PI / 2 - 0.7}
        maxPolarAngle={Math.PI / 2 + 0.5}
      />
    </Canvas>
  )
}

/**
 * Move the camera back far enough that the whole gearset fits the view,
 * whatever shape the window is, then remember that as the "Reset view" spot.
 */
function FitCamera({ controlsRef }: { controlsRef: RefObject<OrbitControlsHandle | null> }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)
  useEffect(() => {
    if (!Number.isFinite(aspect) || aspect <= 0) return // canvas not measured yet
    const radius = 2.75 // ring outer edge plus a margin, in scene units
    const halfFov = MathUtils.degToRad(camera.fov / 2)
    const distance = radius / (Math.tan(halfFov) * Math.min(1, aspect))
    camera.position.set(0, distance * 0.16, distance)
    camera.lookAt(0, 0, 0)
    const controls = controlsRef.current
    if (controls) {
      controls.target.set(0, 0, 0)
      controls.maxDistance = distance * 1.6
      controls.update()
      controls.saveState()
    }
  }, [camera, aspect, controlsRef])
  return null
}

const DEPTH = 0.45 // gear thickness in scene units

/** Extrude a flat gear outline into a solid with softly rounded edges. */
function useExtruded(shape: Shape) {
  const geometry = useMemo(() => {
    const g = new ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.02,
      bevelOffset: -0.02,
      bevelSegments: 2,
      curveSegments: 32,
    })
    g.translate(0, 0, -DEPTH / 2) // centre the thickness on z = 0
    return g
  }, [shape])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

function Gearset({ sun, planet, speeds, planetSpin, playing, inputSpeed }: GearsetSceneProps) {
  const ring = ringTeeth(sun, planet)
  const module = 4 / ring // keeps the ring the same size on screen whatever its tooth count
  const n = planetCount(sun, planet)
  const centreDistance = (module * (sun + planet)) / 2

  const sunGeo = useExtruded(useMemo(() => externalGearShape(sun, module, 0.12), [sun, module]))
  const planetGeo = useExtruded(useMemo(() => externalGearShape(planet, module, 0.08), [planet, module]))
  const ringGeo = useExtruded(useMemo(() => ringGearShape(ring, module, 0.25), [ring, module]))

  const sunRef = useRef<Group>(null)
  const carrierRef = useRef<Group>(null)
  const ringRef = useRef<Group>(null)
  const planetRefs = useRef<Array<Group | null>>([])

  // Current angles. Reset (with teeth meshed) whenever the tooth counts change.
  const start = useMemo(() => meshAngles(sun, planet, ring, n), [sun, planet, ring, n])
  const angles = useRef({ sun: 0, carrier: 0, ring: start.ringAngle, spin: 0 })
  useEffect(() => {
    angles.current = { sun: 0, carrier: 0, ring: start.ringAngle, spin: 0 }
  }, [start])

  // Every frame: advance each part by its exact speed, so the teeth stay meshed.
  useFrame((_, delta) => {
    const a = angles.current
    if (playing && speeds && planetSpin !== null) {
      const step = Math.min(delta, 0.1) * inputSpeed
      a.sun += speeds.sun * step
      a.carrier += speeds.carrier * step
      a.ring += speeds.ring * step
      a.spin += planetSpin * step
    }
    sunRef.current?.rotation.set(0, 0, a.sun)
    carrierRef.current?.rotation.set(0, 0, a.carrier)
    ringRef.current?.rotation.set(0, 0, a.ring)
    planetRefs.current.forEach((p, i) => p?.rotation.set(0, 0, start.planetAngles[i] + a.spin))
  })

  const planetPositions = Array.from({ length: n }, (_, i) => {
    const phi = (i * 2 * Math.PI) / n
    return [centreDistance * Math.cos(phi), centreDistance * Math.sin(phi)] as const
  })
  const ringOuter = 2 + 1.25 * module + 0.25

  return (
    <group>
      <group ref={sunRef}>
        <mesh geometry={sunGeo} castShadow receiveShadow>
          <meshStandardMaterial color={colors.sun} roughness={0.75} metalness={0} />
        </mesh>
      </group>

      <group ref={carrierRef}>
        {/* Carrier plate behind the planets, with a pin for each planet. */}
        <mesh position={[0, 0, -DEPTH / 2 - 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[centreDistance + 0.18, centreDistance + 0.18, 0.12, 64]} />
          <meshStandardMaterial color={colors.carrier} roughness={0.8} />
        </mesh>
        {planetPositions.map(([x, y], i) => (
          <group key={i} position={[x, y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.075, DEPTH + 0.3, 24]} />
              <meshStandardMaterial color={colors.carrier} roughness={0.6} />
            </mesh>
            <group ref={(el) => (planetRefs.current[i] = el)}>
              <mesh geometry={planetGeo} castShadow receiveShadow>
                <meshStandardMaterial color={colors.planet} roughness={0.75} />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      <group ref={ringRef}>
        <mesh geometry={ringGeo} castShadow receiveShadow>
          <meshStandardMaterial color={colors.ring} roughness={0.75} />
        </mesh>
      </group>

      <Html position={[0, 0, DEPTH]} center zIndexRange={[10, 0]} className={styles.tag}>
        Sun
      </Html>
      <Html position={[0, -centreDistance, DEPTH + 0.2]} center zIndexRange={[10, 0]} className={styles.tag}>
        Planets + carrier
      </Html>
      <Html position={[ringOuter * 0.72, ringOuter * 0.72, 0]} center zIndexRange={[10, 0]} className={styles.tag}>
        Ring
      </Html>
    </group>
  )
}
