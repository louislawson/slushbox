import { appliedSuffix, elementLabels, groupLabels } from '../content/gearbox'
import type { LabelSpec } from '../three/labelTypes'

/** Positions along the shaft (scene x), engine on the left, wheels on the right. */
export const X = {
  lockup: -6.95,
  converter: -6.0,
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

/** Four group labels always; a strong label for each applied clutch, band or lock-up. */
export function gearboxLabels(engaged: readonly string[], lockupEngaged: boolean): LabelSpec[] {
  const on = new Set(engaged)
  const applied = (id: string) => `${elementLabels[id]} · ${appliedSuffix}`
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
    ['loRoller', X.loRoller, -1.5],
    ['loRev', X.loRev, -1.95],
  ]
  for (const [id, x, y] of below) if (on.has(id)) labels.push({ id, text: applied(id), position: [x, y, 0], strong: true })
  if (lockupEngaged) {
    labels.push({ id: 'lockup', text: `${groupLabels.lockup} · ${appliedSuffix}`, position: [X.lockup - 0.2, -1.75, 0], strong: true })
  }
  return labels
}
