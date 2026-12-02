import type { ReactNode } from 'react'
import type { PartId } from '../content/parts'
import { PlanetarySet } from '../three/PlanetarySet'
import { X8 } from './layout8'
import { ClutchPack, ConverterWithLockup, Pick, SceneFrame, Shaft } from './sceneParts'
import { planetarySpeeds, visualRate } from './sceneMath'
import type { GearboxSceneProps } from './sceneParts'

/**
 * ZF 8HP70 tooth counts (TRANSMISSION_DATA.md section 1). Planet counts assume
 * standard gears; the ring sizes on screen are chosen to read well.
 */
const GEARSETS = [
  { id: 'GS1', sun: 48, planet: 24, ringPitchRadius: 1.0 },
  { id: 'GS2', sun: 48, planet: 24, ringPitchRadius: 1.0 },
  { id: 'GS3', sun: 69, planet: 21, ringPitchRadius: 1.1 },
  { id: 'GS4', sun: 23, planet: 31, ringPitchRadius: 1.15 },
] as const

/** Which shaft each gearset member sits on (TRANSMISSION_DATA.md, permanent connections). */
const MEMBERS: Record<(typeof GEARSETS)[number]['id'], { sun: string; ring: string; carrier: string }> = {
  GS1: { sun: 'S12', ring: 'R1', carrier: 'C1R4' },
  GS2: { sun: 'S12', ring: 'R2S3', carrier: 'input' },
  GS3: { sun: 'R2S3', ring: 'R3S4', carrier: 'C3' },
  GS4: { sun: 'R3S4', ring: 'C1R4', carrier: 'output' },
}

/**
 * The ZF 8HP laid out along one shaft in the same style as the 4L60-E:
 * converter, brakes A and B, the four gearsets, and clutches C, D and E.
 * Every part turns at the speed the drivetrain simulation gives it.
 */
export function EightSpeedScene(props: GearboxSceneProps) {
  return (
    <SceneFrame
      {...props}
      ariaLabel="3D view of a ZF 8-speed automatic gearbox. Click a part to find out what it does."
      camera={{ radius: 4.45, target: [-3.1, 0.15, 0], narrow: { target: [-1.75, -0.25, 0], radius: 5.4 } }}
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

  return (
    <group>
      {pick(
        'shafts',
        <>
          <Shaft from={X8.converter} to={X8.GS4} radius={0.09} />
          <Shaft from={X8.GS4} to={X8.outputEnd} radius={0.13} />
        </>,
      )}

      <ConverterWithLockup x={X8.converter} lockupX={X8.lockup} readout={readout} lockupEngaged={lockupEngaged} k={k} onSelect={onSelect} />

      {/* Brakes hold a shaft to the case, so their plates are rings out at the edge. Clutches join two shafts: plates round the middle. */}
      {pick(
        'brakes8',
        <>
          <ClutchPack x={X8.A} inner={0.85} outer={1.25} engaged={engaged.has('A')} />
          <ClutchPack x={X8.B} inner={0.85} outer={1.25} engaged={engaged.has('B')} />
        </>,
      )}
      {pick(
        'clutches8',
        <>
          <ClutchPack x={X8.E} inner={0.3} outer={0.8} engaged={engaged.has('E')} />
          <ClutchPack x={X8.C} inner={0.3} outer={0.95} engaged={engaged.has('C')} />
          <ClutchPack x={X8.D} inner={0.3} outer={0.95} engaged={engaged.has('D')} />
        </>,
      )}

      {pick(
        'gearsets8',
        <>
          {GEARSETS.map(({ id, sun, planet, ringPitchRadius }) => {
            const m = MEMBERS[id]
            const speeds = planetarySpeeds(sh[m.sun], sh[m.ring], sh[m.carrier], sun, planet, k)
            return (
              <group key={id} position={[X8[id], 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <PlanetarySet sun={sun} planet={planet} ringPitchRadius={ringPitchRadius} speeds={speeds} playing dim={!loaded[id]} />
              </group>
            )
          })}
        </>,
      )}
    </group>
  )
}
