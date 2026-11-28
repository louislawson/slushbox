import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { ExtrudeGeometry, Group } from 'three'
import type { Shape } from 'three'
import { colors } from '../theme'
import { externalGearShape, meshAngles, ringGearShape } from './gearShapes'
import { planetaryLayout } from './planetaryLayout'

export const GEAR_DEPTH = 0.45 // gear thickness in scene units

/** Visual angular speeds in radians per second (already slowed down for the screen). */
export interface PlanetarySpeeds {
  sun: number
  carrier: number
  ring: number
  /** Planet spin relative to the carrier. */
  planetSpin: number
}

/** Extrude a flat gear outline into a solid with softly rounded edges. */
function useExtruded(shape: Shape) {
  const geometry = useMemo(() => {
    const g = new ExtrudeGeometry(shape, {
      depth: GEAR_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.02,
      bevelOffset: -0.02,
      bevelSegments: 2,
      curveSegments: 32,
    })
    g.translate(0, 0, -GEAR_DEPTH / 2) // centre the thickness on z = 0
    return g
  }, [shape])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

export interface PlanetarySetProps {
  sun: number
  planet: number
  ringPitchRadius: number
  speeds: PlanetarySpeeds | null
  playing: boolean
  /** Fade the set back when it isn't carrying any load. */
  dim?: boolean
}

/**
 * One simple planetary gearset in the XY plane (shaft along z), in soft matte
 * "model kit" materials. Every part turns at the speed it is given; the teeth
 * are meshed once at the start and exact speeds keep them meshed.
 */
export function PlanetarySet({ sun, planet, ringPitchRadius, speeds, playing, dim = false }: PlanetarySetProps) {
  const { ring, module, planets: n, centreDistance } = planetaryLayout(sun, planet, ringPitchRadius)
  const rim = ringPitchRadius / 8

  const sunGeo = useExtruded(useMemo(() => externalGearShape(sun, module, module * 3), [sun, module]))
  const planetGeo = useExtruded(useMemo(() => externalGearShape(planet, module, module * 2), [planet, module]))
  const ringGeo = useExtruded(useMemo(() => ringGearShape(ring, module, rim), [ring, module, rim]))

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
    if (playing && speeds) {
      const dt = Math.min(delta, 0.1)
      a.sun += speeds.sun * dt
      a.carrier += speeds.carrier * dt
      a.ring += speeds.ring * dt
      a.spin += speeds.planetSpin * dt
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
  // Always transparent so fading in and out only changes opacity (switching `transparent` would need a shader rebuild).
  const material = (color: string, roughness = 0.75) => (
    <meshStandardMaterial color={color} roughness={roughness} metalness={0} transparent opacity={dim ? 0.3 : 1} depthWrite={!dim} />
  )

  return (
    <group>
      <group ref={sunRef}>
        <mesh geometry={sunGeo} castShadow receiveShadow>
          {material(colors.sun)}
        </mesh>
      </group>

      <group ref={carrierRef}>
        {/* Carrier plate behind the planets, with a pin for each planet. */}
        <mesh position={[0, 0, -GEAR_DEPTH / 2 - 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[centreDistance + module * 4, centreDistance + module * 4, 0.12, 64]} />
          {material(colors.carrier, 0.8)}
        </mesh>
        {planetPositions.map(([x, y], i) => (
          <group key={i} position={[x, y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[module * 1.6, module * 1.6, GEAR_DEPTH + 0.3, 24]} />
              {material(colors.carrier, 0.6)}
            </mesh>
            <group ref={(el) => (planetRefs.current[i] = el)}>
              <mesh geometry={planetGeo} castShadow receiveShadow>
                {material(colors.planet)}
              </mesh>
            </group>
          </group>
        ))}
      </group>

      <group ref={ringRef}>
        <mesh geometry={ringGeo} castShadow receiveShadow>
          {material(colors.ring)}
        </mesh>
      </group>
    </group>
  )
}
