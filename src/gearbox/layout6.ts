import { appliedSuffix, groupLabels, sixSpeedElementLabels } from '../content/gearbox'
import { parts } from '../content/parts'
import type { PartId } from '../content/parts'
import type { LabelSpec } from '../three/labelTypes'

/**
 * Positions along the shaft for the ZF 6HP26 (scene x), engine on the left.
 * A readable order rather than the real one: the front set, the three driving
 * clutches, brake C, the Ravigneaux, then brake D.
 */
export const X6 = {
  lockup: -6.95,
  converter: -6.0,
  front: -4.0,
  A: -2.95,
  B: -2.25,
  E: -1.55,
  C: -0.75,
  rav: 0.7,
  D: 2.45,
  outputEnd: 4.6,
}

/** Where each element's "applied" tag sits (below the shaft, staggered). */
const ELEMENT_LABEL_Y: Record<string, number> = { A: -1.3, B: -1.9, E: -2.5, C: -1.45, D: -1.6 }

/** Where the "selected" label sits for each part this scene can explain. */
const ANCHORS: Partial<Record<PartId, [number, number, number]>> = {
  converter: [X6.converter, -1.9, 0],
  impeller: [X6.converter - 0.3, -1.9, 0],
  turbine: [X6.converter + 0.3, -1.9, 0],
  stator: [X6.converter, -1.9, 0],
  lockup: [X6.lockup, 1.7, 0],
  sixSpeed: [X6.rav, 2.4, 0],
  frontSet6: [X6.front, -1.6, 0],
  ravigneaux: [X6.rav, -1.85, 0],
  clutches6: [X6.B, 1.35, 0],
  brakes6: [(X6.C + X6.D) / 2, 1.9, 0],
  shafts: [X6.outputEnd - 0.5, 0.6, 0],
}

/** Entries about the whole gearbox: selecting them leaves the camera where it is. */
const NO_FOCUS: PartId[] = ['sixSpeed']

/** Where the camera aims when a part is selected: on the shaft, under its tag (null for whole-gearbox entries). */
export function sixSpeedFocus(id: PartId): [number, number, number] | null {
  const anchor = ANCHORS[id]
  return anchor && !NO_FOCUS.includes(id) ? [anchor[0], 0, 0] : null
}

/**
 * Converter and both gearsets' tags always; a strong tag for each applied
 * clutch, brake and the lock-up (two elements in every gear); and a
 * "selected" tag on the part being explained. `compact` is true on phones.
 */
export function sixSpeedLabels(
  engaged: readonly string[],
  lockupEngaged: boolean,
  selected: PartId | null = null,
  compact = false,
): LabelSpec[] {
  const labels: LabelSpec[] = [
    { id: 'converter', text: groupLabels.converter, position: [X6.converter, 2.1, 0] },
    // On phones the front set's tag sits a little further along, clear of the converter's.
    { id: 'front', text: groupLabels.frontSet, position: compact ? [X6.front + 0.7, 1.45, 0] : [X6.front, 1.7, 0] },
    { id: 'rav', text: groupLabels.ravigneaux, position: [X6.rav, 1.95, 0] },
  ]
  for (const id of engaged) {
    if (!(id in ELEMENT_LABEL_Y)) continue
    // Brake D's tag goes to its output side, so it can't be read as naming the Ravigneaux ring
    // (on phones lower down, under brake D).
    const x = X6[id as keyof typeof X6] + (id === 'D' ? (compact ? 0.45 : 0.6) : 0)
    const y = compact && id === 'D' ? -2.0 : ELEMENT_LABEL_Y[id]
    labels.push({ id, text: `${sixSpeedElementLabels[id]} · ${appliedSuffix}`, position: [x, y, 0], strong: true })
  }
  if (lockupEngaged) {
    labels.push({ id: 'lockup', text: `${groupLabels.lockup} · ${appliedSuffix}`, position: [X6.lockup + 0.15, -1.25, 0], strong: true })
  }
  const anchor = selected ? ANCHORS[selected] : undefined
  if (selected && anchor) labels.push({ id: 'selected', text: parts[selected].title, position: anchor, selected: true })
  return labels
}
