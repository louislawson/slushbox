import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { RefObject } from 'react'
import type { Member } from '../sim/types'
import { colors } from '../theme'
import { FitCamera } from '../three/FitCamera'
import { PlanetarySet } from '../three/PlanetarySet'
import { LabelProjector } from '../three/labels'
import type { LabelRegistry, LabelSpec } from '../three/labelTypes'
import type { OrbitControlsHandle } from '../three/orbitControls'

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
  labels: LabelSpec[]
  labelRegistry: LabelRegistry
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
      <hemisphereLight args={['#ffffff', colors.rim, 1.6]} />
      <directionalLight position={[3, 5, 7]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6} />
      <Gearset {...props} />
      <LabelProjector labels={props.labels} registry={props.labelRegistry} />
      {/* A wall behind the gears that only shows the shadow they cast. */}
      <mesh position={[0, 0, -0.8]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.12} />
      </mesh>
      <FitCamera controlsRef={props.controlsRef} radius={2.75} direction={[0, 0.16, 1]} />
      <OrbitControls
        makeDefault
        ref={props.controlsRef}
        enablePan={false}
        minAzimuthAngle={-0.9}
        maxAzimuthAngle={0.9}
        minPolarAngle={Math.PI / 2 - 0.7}
        maxPolarAngle={Math.PI / 2 + 0.5}
      />
    </Canvas>
  )
}

const RING_PITCH_RADIUS = 2

/** The sandbox's single gearset, turning at the input speed it is given. */
function Gearset({ sun, planet, speeds, planetSpin, playing, inputSpeed }: GearsetSceneProps) {
  const visual =
    speeds && planetSpin !== null
      ? {
          sun: speeds.sun * inputSpeed,
          carrier: speeds.carrier * inputSpeed,
          ring: speeds.ring * inputSpeed,
          planetSpin: planetSpin * inputSpeed,
        }
      : null
  return <PlanetarySet sun={sun} planet={planet} ringPitchRadius={RING_PITCH_RADIUS} speeds={visual} playing={playing} />
}
