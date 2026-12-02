import { isForward, simulate } from './drivetrain'
import type { DriveInputs, DriveState } from './drivetrain'
import type { Truck } from './truck'
import type { TransmissionConfig } from './types'

/**
 * Shift handovers and slow motion (docs/PLAN.md Phase 11). The simulation
 * still shifts instantly; these describe the handover for the picture and
 * stretch truck time while one plays out.
 */

/** How long a handover's fade lasts, in seconds of truck time (a picture, not a measurement). */
export const HANDOVER_S = 0.4
/** Truck time runs at this rate during a gear change while slow motion is on (0.4 s becomes about 3 s). */
export const SLOW_MOTION = 1 / 8

export interface Handover {
  /** Elements that were applied before and aren't now. */
  releasing: string[]
  /** Elements applied now that weren't before. */
  applying: string[]
  /**
   * A one-way clutch lets go or takes hold by itself, so nothing needs timing.
   * Otherwise one element must release just as another applies.
   */
  selfTimed: boolean
}

/** What changes hands between two sets of applied elements. */
export function findHandover(box: TransmissionConfig, before: readonly string[], after: readonly string[]): Handover {
  const releasing = before.filter((e) => !after.includes(e))
  const applying = after.filter((e) => !before.includes(e))
  const selfTimed = [...releasing, ...applying].some((e) => box.elements[e]?.oneWay)
  return { releasing, applying, selfTimed }
}

/** Is this a gear change while driving forwards (the only kind slow motion slows)? */
export function isGearChange(before: DriveState, after: DriveState): boolean {
  return before.gear !== after.gear && isForward(before.selector) && isForward(after.selector)
}

/** How fast truck time runs: SLOW_MOTION while slow motion is on and a gear change's handover is playing, otherwise 1. */
export function timeScaleFor(handoverLeft: number, slowMotion: boolean): number {
  return slowMotion && handoverLeft > 0 ? SLOW_MOTION : 1
}

/** Truck time left in the handover after a step of `dt` truck seconds: a new gear change starts it again. */
export function nextHandoverLeft(before: DriveState, after: DriveState, handoverLeft: number, dt: number): number {
  return isGearChange(before, after) ? HANDOVER_S : Math.max(0, handoverLeft - dt)
}

/**
 * Advance the truck by `realDt` seconds of real time, slowed while a gear
 * change plays out with slow motion on (the sim loop does the same, with
 * helpers like Hold in between).
 */
export function stepWithSlowMotion(
  state: DriveState,
  inputs: DriveInputs,
  realDt: number,
  truck: Truck,
  handoverLeft: number,
  slowMotion: boolean,
): { state: DriveState; handoverLeft: number; timeScale: number } {
  const timeScale = timeScaleFor(handoverLeft, slowMotion)
  const dt = realDt * timeScale
  const next = simulate(state, inputs, dt, truck)
  return { state: next, handoverLeft: nextHandoverLeft(state, next, handoverLeft, dt), timeScale }
}
