import type { ComponentType } from 'react'
import { eightSpeedParts, fourSpeedParts } from '../content/parts'
import type { PartId } from '../content/parts'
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
}

export const fourSpeed: GearboxView = { truck: c1500, Scene: GearboxScene, labels: gearboxLabels, partIds: fourSpeedParts }
export const eightSpeed: GearboxView = { truck: ram1500, Scene: EightSpeedScene, labels: eightSpeedLabels, partIds: eightSpeedParts }
