import { solveSpeeds } from './solver'
import type { Member, ShiftElement, TransmissionConfig } from './types'

/** What the visitor has asked each part of the gearset to do. */
export type Role = 'drive' | 'hold' | 'free' | 'output'
export type Roles = Record<Member, Role>

export interface SandboxSetup {
  sun: number
  planet: number
  roles: Roles
}

export type SandboxStatus =
  | 'ok' // every speed is known
  | 'noDrive' // nothing is driven
  | 'free' // nothing to push against, so the parts idle
  | 'locked' // driven part can't turn

export interface SandboxResult {
  status: SandboxStatus
  ring: number
  /** Speed of each part relative to the input (driven) speed of 1. Null unless status is 'ok'. */
  speeds: Record<Member, number> | null
  /** Speed of each planet spinning on its own axle, measured relative to the carrier it rides on. Null unless status is 'ok'. */
  planetSpin: number | null
  /** Input speed ÷ output speed. Null without an output, or when the output stands still. */
  ratio: number | null
}

export const MIN_TEETH = 8
const MEMBERS: Member[] = ['sun', 'carrier', 'ring']

/** The two 4L60-E gearsets (docs/TRANSMISSION_DATA.md). Planet teeth assume standard gears. */
export const PRESETS = {
  inputSet: { label: '4L60-E input set', sun: 34, planet: 18 },
  reactionSet: { label: '4L60-E reaction set', sun: 34, planet: 22 },
} as const

/** Ring teeth needed for the sun and planets to fit inside it. */
export function ringTeeth(sun: number, planet: number): number {
  return sun + 2 * planet
}

/** Solve a single planetary gearset for the roles the visitor picked. */
export function solveSandbox({ sun, planet, roles }: SandboxSetup): SandboxResult {
  for (const [name, teeth] of [['sun', sun], ['planet', planet]] as const) {
    if (!Number.isInteger(teeth) || teeth < MIN_TEETH) {
      throw new Error(`${name} needs a whole number of teeth, at least ${MIN_TEETH}`)
    }
  }
  const ring = ringTeeth(sun, planet)
  const none: SandboxResult = { status: 'ok', ring, speeds: null, planetSpin: null, ratio: null }
  if (!MEMBERS.some((m) => roles[m] === 'drive')) return { ...none, status: 'noDrive' }

  // Reuse the general solver: one gearset, a shaft per part, and an input
  // shaft that drives each "drive" part through a clutch.
  const elements: Record<string, ShiftElement> = {}
  for (const m of MEMBERS) {
    if (roles[m] === 'drive') elements[m] = { kind: 'clutch', name: m, display: 'clutch', shafts: [m, 'input'] }
    if (roles[m] === 'hold') elements[m] = { kind: 'brake', name: m, display: 'brake', shaft: m }
  }
  const config: TransmissionConfig = {
    id: 'sandbox',
    name: 'Sandbox gearset',
    gearsets: [{ id: 'gs', sun, ring }],
    shafts: { input: [], sun: ['gs.sun'], carrier: ['gs.carrier'], ring: ['gs.ring'] },
    input: 'input',
    output: 'carrier',
    elements,
    gears: {},
  }

  let result
  try {
    result = solveSpeeds(config, Object.keys(config.elements))
  } catch {
    return { ...none, status: 'locked' }
  }
  if (!result.determined) return { ...none, status: 'free' }

  const speeds = { sun: result.shafts.sun, carrier: result.shafts.carrier, ring: result.shafts.ring }
  // Planets roll on the sun: (ωS − ωC)·s = −(ωP − ωC)·p, so spin relative to the carrier is:
  const planetSpin = clean((-(speeds.sun - speeds.carrier) * sun) / planet)
  const output = MEMBERS.find((m) => roles[m] === 'output')
  const outSpeed = output ? speeds[output] : 0
  const ratio = output && Math.abs(outSpeed) > 1e-9 ? 1 / outSpeed : null
  return { status: 'ok', ring, speeds, planetSpin, ratio }
}

function clean(v: number): number {
  return Math.abs(v) < 1e-9 ? 0 : v
}

export type RatioKind ='reduction' | 'overdrive' | 'direct' | 'reverse'

/** Plain-English kind of ratio: slower and stronger, faster, the same, or backwards. */
export function describeRatio(ratio: number): RatioKind {
  if (ratio < 0) return 'reverse'
  if (Math.abs(ratio - 1) < 1e-6) return 'direct'
  return ratio > 1 ? 'reduction' : 'overdrive'
}

/**
 * How many planets to draw. Prefer 4, then 3, 5, 6: the first count where the
 * planets can be spaced evenly (sun + ring divisible by the count) without
 * touching each other. Falls back to the largest count that fits, at least 3.
 */
export function planetCount(sun: number, planet: number): number {
  const ring = ringTeeth(sun, planet)
  const centreDistance = (sun + planet) / 2 // in tooth-module units
  const planetOuterRadius = (planet + 2) / 2
  const fits = (n: number) => 2 * centreDistance * Math.sin(Math.PI / n) > 2 * planetOuterRadius
  const even = [4, 3, 5, 6].find((n) => (sun + ring) % n === 0 && fits(n))
  if (even) return even
  return [6, 5, 4, 3].find(fits) ?? 3
}
