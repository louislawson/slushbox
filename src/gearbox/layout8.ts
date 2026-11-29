import { appliedSuffix, eightSpeedElementLabels, groupLabels } from '../content/gearbox'
import { parts } from '../content/parts'
import type { PartId } from '../content/parts'
import type { LabelSpec } from '../three/labelTypes'

/**
 * Positions along the shaft for the ZF 8HP (scene x), engine on the left.
 * A readable order rather than the real one: the two brakes, gearsets 1 to 4
 * left to right, and each clutch between the gearsets it joins.
 */
export const X8 = {
  lockup: -6.95,
  converter: -6.0,
  A: -4.8,
  B: -3.85,
  GS1: -2.75,
  GS2: -1.0,
  E: -0.2,
  C: 0.8,
  GS3: 1.6,
  D: 2.75,
  GS4: 3.9,
  outputEnd: 6.0,
}

/** Gearset label heights alternate so neighbouring labels don't touch. */
const GEARSET_LABEL_Y = [1.7, 1.95, 1.75, 1.95]
/** Where each element's "applied" label sits: brake A above the shaft, the rest below, staggered. */
const ELEMENT_LABEL_Y: Record<string, number> = { A: 1.55, B: -1.65, E: -1.3, C: -2.0, D: -1.6 }
/** Narrow screens: everything below the shaft, spread further apart. */
const ELEMENT_LABEL_Y_COMPACT: Record<string, number> = { A: -1.4, B: -2.9, E: -1.3, C: -2.3, D: -1.6 }

/** Where the "selected" label sits for each part this scene can explain. */
const ANCHORS: Partial<Record<PartId, [number, number, number]>> = {
  converter: [X8.converter, -1.9, 0],
  impeller: [X8.converter - 0.3, -1.9, 0],
  turbine: [X8.converter + 0.3, -1.9, 0],
  stator: [X8.converter, -1.9, 0],
  lockup: [X8.lockup, 1.7, 0],
  eightSpeed: [X8.GS2, 2.4, 0],
  gearsets8: [(X8.GS2 + X8.GS3) / 2, 2.45, 0],
  brakes8: [(X8.A + X8.B) / 2, 2.25, 0],
  clutches8: [(X8.E + X8.C) / 2, 1.35, 0],
  threeElements: [(X8.E + X8.C) / 2, 1.35, 0],
  shafts: [X8.outputEnd - 0.5, 0.6, 0],
}

/**
 * Converter and four gearset labels always; a strong label for each applied
 * brake, clutch and the lock-up (three elements in every gear); and a
 * "selected" label on the part being explained. On narrow screens (`compact`)
 * the four gearsets share one label so the tags don't pile up.
 */
/** Entries about the whole gearbox: selecting them leaves the camera where it is. */
const NO_FOCUS: PartId[] = ['eightSpeed', 'threeElements']

/** Where the camera aims when a part is selected: on the shaft, under its tag (null for whole-gearbox entries). */
export function eightSpeedFocus(id: PartId): [number, number, number] | null {
  const anchor = ANCHORS[id]
  return anchor && !NO_FOCUS.includes(id) ? [anchor[0], 0, 0] : null
}

export function eightSpeedLabels(
  engaged: readonly string[],
  lockupEngaged: boolean,
  selected: PartId | null = null,
  compact = false,
): LabelSpec[] {
  const labels: LabelSpec[] = [{ id: 'converter', text: groupLabels.converter, position: [X8.converter, 2.1, 0] }]
  if (compact) labels.push({ id: 'gearsets', text: groupLabels.allGearsets, position: [(X8.GS2 + X8.GS3) / 2, 1.9, 0] })
  else
    (['GS1', 'GS2', 'GS3', 'GS4'] as const).forEach((id, i) =>
      labels.push({ id, text: groupLabels.gearset(i + 1), position: [X8[id], GEARSET_LABEL_Y[i], 0] }),
    )
  const heights = compact ? ELEMENT_LABEL_Y_COMPACT : ELEMENT_LABEL_Y
  for (const id of engaged) {
    if (!(id in heights)) continue
    const x = X8[id as keyof typeof X8]
    labels.push({ id, text: `${eightSpeedElementLabels[id]} · ${appliedSuffix}`, position: [x, heights[id], 0], strong: true })
  }
  if (lockupEngaged) {
    labels.push({ id: 'lockup', text: `${groupLabels.lockup} · ${appliedSuffix}`, position: [X8.lockup + 0.15, -1.25, 0], strong: true })
  }
  const anchor = selected ? ANCHORS[selected] : undefined
  if (selected && anchor) labels.push({ id: 'selected', text: parts[selected].title, position: anchor, selected: true })
  return labels
}
