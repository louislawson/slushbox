import { appliedSuffix, elementLabels, groupLabels } from '../content/gearbox'
import { parts } from '../content/parts'
import type { PartId } from '../content/parts'
import type { LabelSpec } from '../three/labelTypes'

/** Positions along the shaft (scene x), engine on the left, wheels on the right. */
export const X = {
  lockup: -6.95,
  converter: -6.0,
  overrun: -4.75,
  forward: -4.3,
  clutch34: -3.85,
  reverseInput: -3.35,
  drum: -2.2,
  inputSet: -0.2,
  reactionSet: 2.3,
  loRoller: 4.0,
  loRev: 4.5,
  outputEnd: 6.6,
}

/** Phone tags for clutches applied together: [shown on, folded in, text]. */
const sharedTags: Array<[string, string, string]> = [
  ['forward', 'overrun', `${elementLabels.forward.replace(' clutch', '')} + overrun · ${appliedSuffix}`],
  ['loRoller', 'loRev', `Lo/roller + lo/rev · ${appliedSuffix}`],
]

/** Where the "selected" label sits for each part. */
const ANCHORS: Partial<Record<PartId, [number, number, number]>> = {
  converter: [X.converter, -1.9, 0],
  impeller: [X.converter - 0.3, -1.9, 0],
  turbine: [X.converter + 0.3, -1.9, 0],
  stator: [X.converter, -1.9, 0],
  lockup: [X.lockup, 1.7, 0],
  forward: [X.forward, 1.15, 0],
  overrun: [X.overrun, 1.0, 0],
  clutch34: [X.clutch34, 1.35, 0],
  reverseInput: [X.reverseInput, 1.55, 0],
  band24: [X.drum, -1.5, 0],
  inputSet: [X.inputSet, -1.6, 0],
  reactionSet: [X.reactionSet, -1.75, 0],
  loRoller: [X.loRoller, 1.2, 0],
  loRev: [X.loRev, 1.5, 0],
  shafts: [X.outputEnd - 0.5, 0.6, 0],
}

/**
 * Four group labels always; a strong label for each applied clutch, band or
 * lock-up; and a "selected" label on the part being explained. On narrow
 * screens (`compact`) clutches that apply together in 3, 2 and 1 share a tag.
 */
/** Where the camera aims when a part is selected: on the shaft, under its tag. */
export function fourSpeedFocus(id: PartId): [number, number, number] | null {
  const anchor = ANCHORS[id]
  return anchor ? [anchor[0], 0, 0] : null
}

export function gearboxLabels(
  engaged: readonly string[],
  lockupEngaged: boolean,
  selected: PartId | null = null,
  compact = false,
): LabelSpec[] {
  const on = new Set(engaged)
  const applied = (id: string) => `${elementLabels[id]} · ${appliedSuffix}`
  const pairs = compact ? sharedTags.filter(([a, b]) => on.has(a) && on.has(b)) : []
  const merged = new Map(pairs.map(([a, , text]) => [a, text] as const))
  for (const [, b] of pairs) on.delete(b)
  const labels: LabelSpec[] = [
    { id: 'converter', text: groupLabels.converter, position: [X.converter, 2.1, 0] },
    {
      id: 'band24',
      text: on.has('band24') ? applied('band24') : elementLabels.band24,
      position: [X.drum, 1.6, 0],
      strong: on.has('band24'),
    },
    { id: 'inputSet', text: groupLabels.inputSet, position: [X.inputSet, 1.75, 0] },
    { id: 'reactionSet', text: groupLabels.reactionSet, position: [X.reactionSet, 1.9, 0] },
  ]
  const below: Array<[string, number, number]> = [
    ['forward', X.forward, -1.35],
    ['clutch34', X.clutch34, -1.75],
    ['reverseInput', X.reverseInput, -2.15],
    ['loRoller', X.loRoller, -1.35],
    ['loRev', X.loRev, -2.05],
  ]
  for (const [id, x, y] of below) {
    if (on.has(id)) labels.push({ id, text: merged.get(id) ?? applied(id), position: [x, y, 0], strong: true })
  }
  // The overrun clutch's tag goes above the shaft, clear of the forward clutch's.
  if (on.has('overrun')) labels.push({ id: 'overrun', text: applied('overrun'), position: [X.overrun - 0.2, 1.3, 0], strong: true })
  if (lockupEngaged) {
    labels.push({ id: 'lockup', text: `${groupLabels.lockup} · ${appliedSuffix}`, position: [X.lockup - 0.2, -1.75, 0], strong: true })
  }
  const anchor = selected ? ANCHORS[selected] : undefined
  if (selected && anchor) labels.push({ id: 'selected', text: parts[selected].title, position: anchor, selected: true })
  return labels
}
