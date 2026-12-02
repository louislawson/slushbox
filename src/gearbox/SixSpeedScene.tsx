import type { ReactNode } from 'react'
import type { PartId } from '../content/parts'
import { PlanetarySet } from '../three/PlanetarySet'
import { RavigneauxSet } from '../three/RavigneauxSet'
import { X6 } from './layout6'
import { planetarySpeeds, visualRate } from './sceneMath'
import { ClutchPack, ConverterWithLockup, Pick, SceneFrame, Shaft } from './sceneParts'
import type { GearboxSceneProps } from './sceneParts'

/** ZF 6HP26 front set (TRANSMISSION_DATA.md section 5): 37/71, so 17-tooth planets fit exactly. */
const FRONT = { sun: 37, planet: 17 }

/**
 * The ZF 6HP26 laid out along one shaft in the same style as the others:
 * converter, the front set (its sun held by the case), clutches A, B and E,
 * brake C, the Ravigneaux set, and brake D. Every part turns at the speed the
 * drivetrain simulation gives it.
 */
export function SixSpeedScene(props: GearboxSceneProps) {
  return (
    <SceneFrame
      {...props}
      ariaLabel="3D view of a ZF 6-speed automatic gearbox. Click a part to find out what it does."
      camera={{ radius: 4.0, target: [-3.1, 0.15, 0], narrow: { target: [-2.3, -0.15, 0], radius: 5.1 } }}
    >
      <Gearbox {...props} />
    </SceneFrame>
  )
}

function Gearbox({ readout, lockupEngaged, loaded, reducedMotion, timeScale, onSelect }: GearboxSceneProps) {
  const pick = (id: PartId, children: ReactNode) => (
    <Pick id={id} onSelect={onSelect}>
      {children}
    </Pick>
  )
  const k = visualRate(reducedMotion) * timeScale // slowed with the truck during a slow-motion shift
  const sh = readout.shafts
  const engaged = new Set(readout.engaged)
  // Front set: sun held (S1), ring = input, carrier = C1 (the A and B drums).
  const frontSpeeds = planetarySpeeds(sh.S1 ?? 0, sh.input ?? 0, sh.C1 ?? 0, FRONT.sun, FRONT.planet, k)
  const ravSpeeds = { largeSun: (sh.S2 ?? 0) * k, smallSun: (sh.S3 ?? 0) * k, carrier: (sh.C2 ?? 0) * k, ring: (sh.output ?? 0) * k }

  return (
    <group>
      {pick(
        'shafts',
        <>
          <Shaft from={X6.converter} to={X6.rav} radius={0.09} />
          <Shaft from={X6.rav} to={X6.outputEnd} radius={0.13} />
        </>,
      )}

      <ConverterWithLockup x={X6.converter} lockupX={X6.lockup} readout={readout} lockupEngaged={lockupEngaged} k={k} onSelect={onSelect} />

      {pick(
        'frontSet6',
        <group position={[X6.front, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <PlanetarySet {...FRONT} ringPitchRadius={1.0} speeds={frontSpeeds} playing dim={!loaded.front} />
        </group>,
      )}

      {/* Clutches join two shafts: plates round the middle. Brakes hold to the case: rings out at the edge. */}
      {pick(
        'clutches6',
        <>
          <ClutchPack x={X6.A} inner={0.3} outer={0.75} engaged={engaged.has('A')} />
          <ClutchPack x={X6.B} inner={0.3} outer={0.9} engaged={engaged.has('B')} />
          <ClutchPack x={X6.E} inner={0.3} outer={1.05} engaged={engaged.has('E')} />
        </>,
      )}
      {pick(
        'brakes6',
        <>
          <ClutchPack x={X6.C} inner={0.85} outer={1.25} engaged={engaged.has('C')} />
          <ClutchPack x={X6.D} inner={0.85} outer={1.25} engaged={engaged.has('D')} />
        </>,
      )}

      {pick(
        'ravigneaux',
        <group position={[X6.rav, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <RavigneauxSet ringPitchRadius={1.15} speeds={ravSpeeds} playing dim={!loaded.ravLong && !loaded.ravShort} />
        </group>,
      )}
    </group>
  )
}
