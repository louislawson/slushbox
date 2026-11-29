import { appliedSuffix, groupLabels, threeSpeedElementLabels } from '../content/gearbox'
import { parts } from '../content/parts'
import type { PartId } from '../content/parts'
import type { LabelSpec } from '../three/labelTypes'

/**
 * Positions along the shaft for the TH350 (scene x), engine on the left.
 * A readable order rather than the real one: the two driving clutches, the
 * sun shell with the overrun band round it, the intermediate clutch and its
 * sprag, the two gearsets, then the low roller and the low and reverse clutch.
 * No lock-up clutch: the converter sits on its own.
 */
export const X3 = {
  converter: -6.0,
  forward: -4.5,
  direct: -3.95,
  drum: -2.85,
  intermediate: -1.7,
  sprag: -1.3,
  front: 0.3,
  rear: 2.7,
  lowRoller: 4.3,
  lowRev: 4.8,
  outputEnd: 6.6,
}

/** Phone tags for elements applied together (3rd, and 1): [shown on, folded in, text]. */
const sharedTags: Array<[string, string, string]> = [
  ['forward', 'direct', `Forward + direct · ${appliedSuffix}`],
  ['lowRoller', 'lowRev', `Low roller + low/rev · ${appliedSuffix}`],
]

/** Where each element's "applied" tag sits below the shaft (x, y). */
const BELOW: Array<[string, number, number]> = [
  ['forward', X3.forward, -1.35],
  ['direct', X3.direct, -2.25],
  ['intermediate', X3.intermediate + 0.2, -1.6],
  ['lowRoller', X3.lowRoller, -1.35],
  ['lowRev', X3.lowRev, -2.15],
]

/** Where the "selected" label sits for each part this scene can explain. */
const ANCHORS: Partial<Record<PartId, [number, number, number]>> = {
  converter: [X3.converter, -1.9, 0],
  impeller: [X3.converter - 0.3, -1.9, 0],
  turbine: [X3.converter + 0.3, -1.9, 0],
  stator: [X3.converter, -1.9, 0],
  threeSpeed: [(X3.front + X3.rear) / 2, 2.4, 0],
  clutches3: [(X3.forward + X3.direct) / 2, 1.35, 0],
  intermediate3: [X3.drum, -1.55, 0],
  simpson: [(X3.front + X3.rear) / 2, -1.75, 0],
  lowRev3: [(X3.lowRoller + X3.lowRev) / 2, 1.6, 0],
  shafts: [X3.outputEnd - 0.5, 0.6, 0],
}

/** Entries about the whole gearbox: selecting them leaves the camera where it is. */
const NO_FOCUS: PartId[] = ['threeSpeed']

/** Where the camera aims when a part is selected: on the shaft, under its tag (null for whole-gearbox entries). */
export function threeSpeedFocus(id: PartId): [number, number, number] | null {
  // The Simpson gearset aims at the rear set, so it isn't hidden under the open panel (its tag stays between the sets).
  if (id === 'simpson') return [X3.rear, 0, 0]
  const anchor = ANCHORS[id]
  return anchor && !NO_FOCUS.includes(id) ? [anchor[0], 0, 0] : null
}

/**
 * The converter, both gearsets and the overrun band always (the band in ink
 * when applied); a strong tag for each applied clutch and one-way clutch; and
 * a "selected" tag on the part being explained. On phones (`compact`) the low
 * roller and the low and reverse clutch share a tag in 1. No lock-up tag: there's
 * no lock-up clutch.
 */
export function threeSpeedLabels(
  engaged: readonly string[],
  _lockupEngaged: boolean,
  selected: PartId | null = null,
  compact = false,
): LabelSpec[] {
  const on = new Set(engaged)
  const applied = (id: string) => `${threeSpeedElementLabels[id]} · ${appliedSuffix}`
  const pairs = compact ? sharedTags.filter(([a, b]) => on.has(a) && on.has(b)) : []
  const merged = new Map(pairs.map(([a, , text]) => [a, text] as const))
  for (const [, b] of pairs) on.delete(b)
  const labels: LabelSpec[] = [
    { id: 'converter', text: groupLabels.converter, position: [X3.converter, 2.1, 0] },
    {
      id: 'overrunBand',
      text: on.has('overrunBand') ? applied('overrunBand') : threeSpeedElementLabels.overrunBand,
      // A little towards the gearsets, clear of the converter's tag on phones.
      position: [X3.drum + 0.6, 1.6, 0],
      strong: on.has('overrunBand'),
    },
    { id: 'front', text: groupLabels.frontSet, position: [X3.front, 1.7, 0] },
    { id: 'rear', text: groupLabels.rearSet, position: [X3.rear, 1.7, 0] },
  ]
  for (const [id, x, y] of BELOW) {
    if (on.has(id)) labels.push({ id, text: merged.get(id) ?? applied(id), position: [x, y, 0], strong: true })
  }
  const anchor = selected ? ANCHORS[selected] : undefined
  if (selected && anchor) labels.push({ id: 'selected', text: parts[selected].title, position: anchor, selected: true })
  return labels
}
