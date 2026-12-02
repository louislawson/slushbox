import type { ComponentType } from 'react'
import { eightSpeedElementLabels, elementLabels, representativeNotes, sixSpeedElementLabels, threeSpeedElementLabels } from '../content/gearbox'
import {
  eightSpeedParts,
  eightSpeedThingsToTry,
  fourSpeedParts,
  sixSpeedParts,
  sixSpeedThingsToTry,
  thingsToTry,
  threeSpeedParts,
  threeSpeedThingsToTry,
} from '../content/parts'
import type { PartId, ThingToTry } from '../content/parts'
import type { Selector } from '../sim/drivetrain'
import type { Truck } from '../sim/truck'
import { bmw545i } from '../sim/trucks/bmw545i'
import { c10 } from '../sim/trucks/c10'
import { c1500 } from '../sim/trucks/c1500'
import { ram1500 } from '../sim/trucks/ram1500'
import type { LabelSpec } from '../three/labelTypes'
import { EightSpeedScene } from './EightSpeedScene'
import { GearboxScene } from './GearboxScene'
import { SixSpeedScene } from './SixSpeedScene'
import { ThreeSpeedScene } from './ThreeSpeedScene'
import { fourSpeedFocus, gearboxLabels } from './layout'
import { threeSpeedFocus, threeSpeedLabels } from './layout3'
import { sixSpeedFocus, sixSpeedLabels } from './layout6'
import { eightSpeedFocus, eightSpeedLabels } from './layout8'
import type { GearboxSceneProps } from './sceneParts'

/** Everything that differs between the gearbox screens. */
export interface GearboxView {
  truck: Truck
  Scene: ComponentType<GearboxSceneProps>
  /** `compact` is true on narrow screens. */
  labels: (engaged: readonly string[], lockupEngaged: boolean, selected: PartId | null, compact: boolean) => LabelSpec[]
  partIds: readonly PartId[]
  /** Where the camera aims for a selected part, or null to leave it where it is. */
  focus: (id: PartId) => [number, number, number] | null
  /** Short on-screen names for the gearbox's clutches and brakes (for the slow-motion caption). */
  elementLabels: Record<string, string>
  /** Lever positions, in order. */
  selectors: readonly Selector[]
  thingsToTry: readonly ThingToTry[]
  /** The "representative numbers" note. */
  note: string
  /** The fuel figure at a steady 100 km/h the fuel model is tuned to, in US mpg: the EPA highway figure, or a representative one when there's none. */
  fuelTarget: { usMpg: number; official: boolean }
}

export const threeSpeed: GearboxView = {
  truck: c10,
  Scene: ThreeSpeedScene,
  labels: threeSpeedLabels,
  partIds: threeSpeedParts,
  focus: threeSpeedFocus,
  elementLabels: threeSpeedElementLabels,
  selectors: ['P', 'R', 'N', 'D', '2', '1'],
  thingsToTry: threeSpeedThingsToTry,
  note: representativeNotes.threeSpeed,
  fuelTarget: { usMpg: 12.5, official: false },
}

export const fourSpeed: GearboxView = {
  truck: c1500,
  Scene: GearboxScene,
  labels: gearboxLabels,
  partIds: fourSpeedParts,
  focus: fourSpeedFocus,
  elementLabels,
  selectors: ['P', 'R', 'N', 'D', '3', '2', '1'],
  thingsToTry,
  note: representativeNotes.fourSpeed,
  fuelTarget: { usMpg: 17, official: true },
}
export const sixSpeed: GearboxView = {
  truck: bmw545i,
  Scene: SixSpeedScene,
  labels: sixSpeedLabels,
  partIds: sixSpeedParts,
  focus: sixSpeedFocus,
  elementLabels: sixSpeedElementLabels,
  selectors: ['P', 'R', 'N', 'D'],
  thingsToTry: sixSpeedThingsToTry,
  note: representativeNotes.sixSpeed,
  fuelTarget: { usMpg: 22, official: true },
}
export const eightSpeed: GearboxView = {
  truck: ram1500,
  Scene: EightSpeedScene,
  labels: eightSpeedLabels,
  partIds: eightSpeedParts,
  focus: eightSpeedFocus,
  elementLabels: eightSpeedElementLabels,
  selectors: ['P', 'R', 'N', 'D'],
  thingsToTry: eightSpeedThingsToTry,
  note: representativeNotes.eightSpeed,
  fuelTarget: { usMpg: 21, official: true },
}
