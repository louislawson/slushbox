import type { ReactNode } from 'react'
import { DoubleSide } from 'three'
import type { PartId } from '../content/parts'
import { colors } from '../theme'
import { PlanetarySet } from '../three/PlanetarySet'
import { X3 } from './layout3'
import { planetarySpeeds, visualRate } from './sceneMath'
import { Band, ClutchPack, ConverterWithLockup, Pick, SceneFrame, Shaft, Spinning } from './sceneParts'
import type { GearboxSceneProps } from './sceneParts'

/** TH350 Simpson gearset (TRANSMISSION_DATA.md section 6): both sets 34/66, so 16-tooth planets fit exactly. */
const SET = { sun: 34, planet: 16 }

/**
 * The TH350 laid out along one shaft in the same style as the others:
 * converter (no lock-up clutch), the forward and direct clutches, the sun
 * shell with the overrun band round it, the intermediate clutch and sprag,
 * the two identical gearsets on one sun, then the low roller and the low and
 * reverse clutch. Every part turns at the speed the drivetrain simulation gives it.
 */
export function ThreeSpeedScene(props: GearboxSceneProps) {
  return (
    <SceneFrame
      {...props}
      ariaLabel="3D view of a GM 3-speed automatic gearbox. Click a part to find out what it does."
      camera={{ radius: 4.45, target: [-2.2, 0, 0], narrow: { target: [-1.8, 0.2, 0], radius: 5.4 } }}
    >
      <Gearbox {...props} />
    </SceneFrame>
  )
}

function Gearbox({ readout, loaded, reducedMotion, timeScale, onSelect }: GearboxSceneProps) {
  const pick = (id: PartId, children: ReactNode) => (
    <Pick id={id} onSelect={onSelect}>
      {children}
    </Pick>
  )
  const k = visualRate(reducedMotion) * timeScale // slowed with the truck during a slow-motion shift
  const sh = readout.shafts
  const engaged = new Set(readout.engaged)
  // Front set: sun = shared sun, ring = forward clutch hub, carrier = output.
  // Rear set: sun = shared sun, ring = output, carrier = held for 1st and Reverse.
  const frontSpeeds = planetarySpeeds(sh.sun ?? 0, sh.ringF ?? 0, sh.output ?? 0, SET.sun, SET.planet, k)
  const rearSpeeds = planetarySpeeds(sh.sun ?? 0, sh.output ?? 0, sh.carrierR ?? 0, SET.sun, SET.planet, k)

  return (
    <group>
      {pick(
        'shafts',
        <>
          <Shaft from={X3.converter} to={X3.rear} radius={0.09} />
          <Shaft from={X3.rear} to={X3.outputEnd} radius={0.13} />
        </>,
      )}

      <ConverterWithLockup x={X3.converter} readout={readout} lockupEngaged={false} k={k} onSelect={onSelect} />

      {/* Clutches join two shafts: plates round the middle. */}
      {pick(
        'clutches3',
        <>
          <ClutchPack x={X3.forward} inner={0.3} outer={0.75} engaged={engaged.has('forward')} />
          <ClutchPack x={X3.direct} inner={0.3} outer={0.95} engaged={engaged.has('direct')} />
        </>,
      )}

      {/* The sun shell (drum) joining both suns, with the overrun band round it; the intermediate clutch holds to the case through its sprag. */}
      {pick(
        'intermediate3',
        <>
          <Spinning x={X3.drum} speed={(sh.sun ?? 0) * k}>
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
          <Band x={X3.drum} engaged={engaged.has('overrunBand')} />
          <ClutchPack x={X3.intermediate} inner={0.85} outer={1.25} engaged={engaged.has('intermediate')} />
          <ClutchPack x={X3.sprag} inner={0.35} outer={0.8} plates={1} engaged={engaged.has('intermediate')} />
        </>,
      )}

      {pick(
        'simpson',
        <>
          <group position={[X3.front, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <PlanetarySet {...SET} ringPitchRadius={1.05} speeds={frontSpeeds} playing dim={!loaded.front} />
          </group>
          <group position={[X3.rear, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <PlanetarySet {...SET} ringPitchRadius={1.05} speeds={rearSpeeds} playing dim={!loaded.rear} />
          </group>
        </>,
      )}

      {/* The low roller (one-way) and the low and reverse clutch both hold the rear carrier. */}
      {pick(
        'lowRev3',
        <>
          <ClutchPack x={X3.lowRoller} inner={0.4} outer={0.9} plates={1} engaged={engaged.has('lowRoller')} />
          <ClutchPack x={X3.lowRev} inner={0.85} outer={1.25} engaged={engaged.has('lowRev')} />
        </>,
      )}
    </group>
  )
}
