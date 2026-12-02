import type { ReactNode } from 'react'
import { DoubleSide } from 'three'
import type { PartId } from '../content/parts'
import { colors } from '../theme'
import { PlanetarySet } from '../three/PlanetarySet'
import { X } from './layout'
import { Band, ClutchPack, ConverterWithLockup, Pick, SceneFrame, Shaft, Spinning } from './sceneParts'
import { planetarySpeeds, visualRate } from './sceneMath'
import type { GearboxSceneProps } from './sceneParts'

/** 4L60-E tooth counts (TRANSMISSION_DATA.md); planet counts assume standard gears. */
const INPUT_SET = { sun: 34, planet: 18 }
const REACTION_SET = { sun: 34, planet: 22 }

/**
 * The whole 4L60-E laid out along one shaft: torque converter, clutches,
 * band and both planetary sets. Every part turns at the speed the drivetrain
 * simulation gives it (slowed right down so you can follow it).
 */
export function GearboxScene(props: GearboxSceneProps) {
  return (
    <SceneFrame
      {...props}
      ariaLabel="3D view of a 4L60-E automatic gearbox. Click a part to find out what it does."
      camera={{ radius: 4.45, target: [-2.35, 0, 0], narrow: { target: [-1.95, 0.2, 0], radius: 5.4 } }}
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
  // Input set: sun = Si, ring = Rc, carrier = output. Reaction set: sun = Sr, ring = output, carrier = Rc.
  const inputSpeeds = planetarySpeeds(sh.Si, sh.Rc, sh.output, INPUT_SET.sun, INPUT_SET.planet, k)
  const reactionSpeeds = planetarySpeeds(sh.Sr, sh.output, sh.Rc, REACTION_SET.sun, REACTION_SET.planet, k)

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

      <ConverterWithLockup x={X.converter} lockupX={X.lockup} readout={readout} lockupEngaged={lockupEngaged} k={k} onSelect={onSelect} />

      {pick('overrun', <ClutchPack x={X.overrun} inner={0.3} outer={0.6} plates={2} engaged={engaged.has('overrun')} />)}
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
