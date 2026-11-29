import type { ComponentType } from 'react'
import { representativeNotes } from '../content/gearbox'
import { eightSpeedParts, eightSpeedThingsToTry, fourSpeedParts, thingsToTry } from '../content/parts'
import type { PartId } from '../content/parts'
import type { Selector } from '../sim/drivetrain'
import type { Truck } from '../sim/truck'
import { c1500 } from '../sim/trucks/c1500'
import { ram1500 } from '../sim/trucks/ram1500'
import type { LabelSpec } from '../three/labelTypes'
import { EightSpeedScene } from './EightSpeedScene'
import { GearboxScene } from './GearboxScene'
import { gearboxLabels } from './layout'
import { eightSpeedLabels } from './layout8'
import type { GearboxSceneProps } from './sceneParts'

/** Everything that differs between the two gearbox screens. */
export interface GearboxView {
  truck: Truck
  Scene: ComponentType<GearboxSceneProps>
  /** `compact` is true on narrow screens. */
  labels: (engaged: readonly string[], lockupEngaged: boolean, selected: PartId | null, compact: boolean) => LabelSpec[]
  partIds: readonly PartId[]
  /** Lever positions, in order. */
  selectors: readonly Selector[]
  thingsToTry: readonly string[]
  /** The "representative numbers" note. */
  note: string
  /** The truck's EPA highway figure the fuel model is tuned to, in US mpg. */
  epaHighwayMpg: number
}

export const fourSpeed: GearboxView = {
  truck: c1500,
  Scene: GearboxScene,
  labels: gearboxLabels,
  partIds: fourSpeedParts,
  selectors: ['P', 'R', 'N', 'D', '3', '2', '1'],
  thingsToTry,
  note: representativeNotes.fourSpeed,
  epaHighwayMpg: 17,
}
export const eightSpeed: GearboxView = {
  truck: ram1500,
  Scene: EightSpeedScene,
  labels: eightSpeedLabels,
  partIds: eightSpeedParts,
  selectors: ['P', 'R', 'N', 'D'],
  thingsToTry: eightSpeedThingsToTry,
  note: representativeNotes.eightSpeed,
  epaHighwayMpg: 21,
}
