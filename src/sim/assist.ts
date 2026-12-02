import type { DriveInputs } from './drivetrain'

/**
 * Driving helpers for the "Try it" buttons (docs/PLAN.md Phase 10). Hold works
 * the throttle like a simple cruise control; Lift off drives up to a speed and
 * lets go. They only drive the existing simulation, so every number on screen
 * stays the truck's own.
 */

/** Hold never presses harder than this, so it climbs and shifts up gently instead of kicking down. */
export const HOLD_MAX_THROTTLE = 0.6
/** Throttle per km/h below the target speed. */
const HOLD_P = 0.02
/** Throttle added per second, per km/h below the target speed. */
const HOLD_I = 0.03
/** The slow, steady part only builds up near the target, so climbing from rest doesn't overshoot. */
const HOLD_I_BAND_KMH = 15

/** Holding a speed; `integral` is the cruise control's slowly built-up throttle. */
export interface Hold {
  kind: 'hold'
  kmh: number
  integral: number
}

/** Accelerating to `kmh`, after which the throttle closes and the helper ends. */
export interface LiftOff {
  kind: 'liftOff'
  kmh: number
}

/** Lift off accelerates at this throttle: brisk, but no kickdown. */
export const LIFT_OFF_THROTTLE = 0.5

export type Assist = Hold | LiftOff

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

/** Start holding `kmh`, from the throttle the truck is on now so it takes over smoothly. */
export function startHold(kmh: number, throttle: number): Hold {
  return { kind: 'hold', kmh, integral: clamp(throttle, 0, HOLD_MAX_THROTTLE) }
}

/** Start a lift-off at `kmh` (the truck starts from rest). */
export function startLiftOff(kmh: number): LiftOff {
  return { kind: 'liftOff', kmh }
}

/** One step of a helper: the throttle it wants now, and its updated state (null once it has finished). */
export function stepAssist(assist: Assist, speedKmh: number, dt: number): { assist: Assist | null; throttle: number } {
  if (assist.kind === 'liftOff') {
    return speedKmh >= assist.kmh ? { assist: null, throttle: 0 } : { assist, throttle: LIFT_OFF_THROTTLE }
  }
  const err = assist.kmh - speedKmh
  const integral = Math.abs(err) < HOLD_I_BAND_KMH ? clamp(assist.integral + err * HOLD_I * dt, 0, HOLD_MAX_THROTTLE) : assist.integral
  const throttle = clamp(integral + err * HOLD_P, 0, HOLD_MAX_THROTTLE)
  return { assist: { ...assist, integral }, throttle }
}

/** Touching the throttle, the brake or the lever takes over from a helper; lock-up and faults don't. */
export function takesOver(control: keyof DriveInputs): boolean {
  return control === 'throttle' || control === 'brake' || control === 'selector'
}
