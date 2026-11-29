import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group } from 'three'
import { colors } from '../theme'
import { externalGearShape, ringGearShape } from './gearShapes'
import { GEAR_DEPTH, useExtruded } from './useExtruded'

/** Visual angular speeds in radians per second (already slowed down for the screen). */
export interface RavigneauxSpeeds {
  largeSun: number
  smallSun: number
  carrier: number
  ring: number
}

/** Teeth drawn on the pinions. The real long pinion isn't a standard gear (it would need 23.5), so both are approximate. */
const LONG_PINION_TEETH = 24
const SHORT_PINION_TEETH = 13
const PAIRS = 3 // three long and three short pinions (ATSG)

/**
 * A Ravigneaux gearset (shaft along z): a large sun meshing long pinions in
 * the front plane, a small sun meshing short pinions in the rear plane, the
 * short pinions also meshing the long ones, all on one carrier, and one ring
 * round the long pinions at the rear. Tooth counts set the sizes (ring 85,
 * large sun 38, small sun 31 by default); pinion teeth are drawn
 * approximately, but every part turns at its exact speed.
 */
export function RavigneauxSet(props: {
  largeSun?: number
  smallSun?: number
  ring?: number
  ringPitchRadius: number
  speeds: RavigneauxSpeeds | null
  playing: boolean
  dim?: boolean
}) {
  const { largeSun = 38, smallSun = 31, ring = 85, ringPitchRadius, speeds, playing, dim = false } = props
  const m = (2 * ringPitchRadius) / ring // module
  const longTeeth = (ring - largeSun) / 2 // 23.5 for the 6HP26: not a whole number, hence the approximate teeth
  const longR = (longTeeth * m) / 2 // long pinion pitch radius
  const longCentre = (largeSun * m) / 2 + longR
  const shortR = (SHORT_PINION_TEETH * m) / 2
  const shortCentre = (smallSun * m) / 2 + shortR
  // Angle between a long pinion and its short partner, so the two pitch circles touch.
  const d = shortR + longR
  const offset = Math.acos((shortCentre ** 2 + longCentre ** 2 - d ** 2) / (2 * shortCentre * longCentre))
  const h = GEAR_DEPTH / 2 + 0.2 // half the distance between the planes: wide enough to see the step between the suns and the short pinions
  const rim = ringPitchRadius / 8

  const largeSunGeo = useExtruded(useMemo(() => externalGearShape(largeSun, m, m * 3), [largeSun, m]))
  const smallSunGeo = useExtruded(useMemo(() => externalGearShape(smallSun, m, m * 3), [smallSun, m]))
  const longGeo = useExtruded(
    useMemo(() => externalGearShape(LONG_PINION_TEETH, (2 * longR) / LONG_PINION_TEETH, m * 1.5), [longR, m]),
    2 * h + GEAR_DEPTH,
  )
  const shortGeo = useExtruded(useMemo(() => externalGearShape(SHORT_PINION_TEETH, m, m * 1.5), [m]))
  const ringGeo = useExtruded(useMemo(() => ringGearShape(ring, m, rim), [ring, m, rim]))

  const largeRef = useRef<Group>(null)
  const smallRef = useRef<Group>(null)
  const carrierRef = useRef<Group>(null)
  const ringRef = useRef<Group>(null)
  const longRefs = useRef<Array<Group | null>>([])
  const shortRefs = useRef<Array<Group | null>>([])
  const angles = useRef({ large: 0, small: 0, carrier: 0, ring: 0, long: 0, short: 0 })

  useFrame((_, delta) => {
    const a = angles.current
    if (playing && speeds) {
      const dt = Math.min(delta, 0.1)
      a.large += speeds.largeSun * dt
      a.small += speeds.smallSun * dt
      a.carrier += speeds.carrier * dt
      a.ring += speeds.ring * dt
      // Pinion spin relative to the carrier: long from the large sun, short from the small sun (they agree).
      a.long += (-(speeds.largeSun - speeds.carrier) * largeSun * dt) / longTeeth
      a.short += (-(speeds.smallSun - speeds.carrier) * smallSun * dt) / SHORT_PINION_TEETH
    }
    largeRef.current?.rotation.set(0, 0, a.large)
    smallRef.current?.rotation.set(0, 0, a.small)
    carrierRef.current?.rotation.set(0, 0, a.carrier)
    ringRef.current?.rotation.set(0, 0, a.ring)
    longRefs.current.forEach((p) => p?.rotation.set(0, 0, a.long))
    shortRefs.current.forEach((p) => p?.rotation.set(0, 0, a.short))
  })

  // Always transparent so fading only changes opacity (switching `transparent` would need a shader rebuild).
  const material = (color: string, roughness = 0.75) => (
    <meshStandardMaterial color={color} roughness={roughness} metalness={0} transparent opacity={dim ? 0.3 : 1} depthWrite={!dim} />
  )
  const pairs = Array.from({ length: PAIRS }, (_, i) => (i * 2 * Math.PI) / PAIRS)

  return (
    <group>
      {/* Front plane (z < 0): large sun. Rear plane (z > 0): small sun and the ring. */}
      <group ref={largeRef} position={[0, 0, -h]}>
        <mesh geometry={largeSunGeo} castShadow receiveShadow>
          {material(colors.sun)}
        </mesh>
      </group>
      <group ref={smallRef} position={[0, 0, h]}>
        <mesh geometry={smallSunGeo} castShadow receiveShadow>
          {material(colors.sun)}
        </mesh>
      </group>

      <group ref={carrierRef}>
        {/* Carrier plate on the far (output) side, so the large sun and pinions stay in view, with a pin for each pinion. */}
        <mesh position={[0, 0, h + GEAR_DEPTH / 2 + 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[longCentre + m * 6, longCentre + m * 6, 0.12, 64]} />
          {material(colors.carrier, 0.8)}
        </mesh>
        {pairs.map((phi, i) => (
          <group key={i}>
            <group position={[longCentre * Math.cos(phi), longCentre * Math.sin(phi), 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[m * 1.4, m * 1.4, 2 * h + GEAR_DEPTH + 0.3, 20]} />
                {material(colors.carrier, 0.6)}
              </mesh>
              <group ref={(el) => (longRefs.current[i] = el)}>
                <mesh geometry={longGeo} castShadow receiveShadow>
                  {material(colors.planet)}
                </mesh>
              </group>
            </group>
            <group position={[shortCentre * Math.cos(phi - offset), shortCentre * Math.sin(phi - offset), h]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[m * 1.2, m * 1.2, GEAR_DEPTH + 0.3, 16]} />
                {material(colors.carrier, 0.6)}
              </mesh>
              <group ref={(el) => (shortRefs.current[i] = el)}>
                <mesh geometry={shortGeo} castShadow receiveShadow>
                  {material(colors.planet)}
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>

      <group ref={ringRef} position={[0, 0, h]}>
        <mesh geometry={ringGeo} castShadow receiveShadow>
          {material(colors.ring)}
        </mesh>
      </group>
    </group>
  )
}
