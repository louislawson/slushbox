import type { ConverterParams } from './converter'
import { gearRatio } from './solver'
import type { TransmissionConfig } from './types'

/**
 * Shift points, as transmission output shaft rpm by throttle opening (TPS %).
 * `up[g]` lists the speeds above which the gearbox shifts up out of gear g,
 * one per `tps` column; Infinity marks "no shift at this throttle".
 * `down[g]` is the light-throttle speed below which it shifts down out of gear g.
 */
export interface ShiftChart {
  tps: number[]
  up: Record<number, number[]>
  down: Record<number, number>
}

/** A lever position below D (the 4L60-E's 3, 2 and 1). */
export type ManualRange = '3' | '2' | '1'

/** The gears a lever position allows, and the extra elements it applies (ATSG application chart). */
export interface RangeRule {
  lowest: number
  highest: number
  /** Elements applied on top of the gear's own, by gear (e.g. the overrun clutch). Shown, not solved: they act alongside elements already engaged. */
  extra: Record<number, string[]>
}

/** When the lock-up clutch applies by itself (lock-up set to Auto). */
export interface LockupRule {
  /** Lowest gear it applies in. */
  minGear: number
  /** Applies at or above this speed... */
  onKmh: number
  /** ...and only at this much throttle or less (0 to 1). */
  onMaxThrottle: number
  /** Releases below this speed... */
  offKmh: number
  /** ...or above this much throttle (0 to 1). */
  offThrottle: number
  /** The turbine must have caught up to this share of engine speed before it applies (smooths the clunk). */
  minSpeedRatio: number
}

/**
 * One truck: engine, vehicle and gearbox together, as plain data. The
 * transmission's ratios and engaged elements are exact; the rest is
 * representative unless its source says otherwise.
 */
export interface Truck {
  id: string
  /** Shown on screen, e.g. "1993 Chevrolet C1500". */
  name: string
  transmission: TransmissionConfig
  /** Elements applied in Park. */
  parkElements: string[]
  shiftChart: ShiftChart
  /** Lever positions below D, if the truck has them. */
  ranges?: Partial<Record<ManualRange, RangeRule>>
  /** Gears that engine-brake when you lift off, for each lever position the truck has. */
  engineBraking: Partial<Record<'D' | ManualRange, number[]>>
  /** The one-way clutch that freewheels in each gear that can't engine-brake (to draw true speeds while coasting). */
  freewheelElement?: Record<number, string>
  /** Absent for a gearbox without a lock-up clutch (the 1973 TH350): the converter always slips. */
  lockup?: LockupRule
  converter: ConverterParams
  idleRpm: number
  revLimitRpm: number
  /** Full-throttle torque curve: [rpm, N·m]. */
  torqueCurve: Array<[number, number]>
  engineInertia: number
  turbineInertia: number
  massKg: number
  wheelRadiusM: number
  axleRatio: number
  driveEfficiency: number
  rollingResistance: number
  dragAreaM2: number
  maxBrakeG: number
  /** Most force the driven tyres can put down, as a share of the truck's weight. */
  tractionG: number
  fuel: FuelModel
}

/**
 * Willans-line fuel model (representative):
 * fuel power = (flywheel power + loss power) ÷ efficiency.
 * Loss power is the engine's own friction and pumping, as a torque that grows
 * with rpm times engine speed, so the same work costs more fuel at high revs.
 */
export interface FuelModel {
  /** Share of the fuel's energy that becomes work on the pistons (about 0.3 to 0.4). */
  efficiency: number
  /** Friction and pumping torque in N·m: a + b × rpm. */
  lossTorque: [number, number]
}

/** Number of forward gears: the transmission's gears named 1, 2, 3... */
export function forwardGears(t: TransmissionConfig): number {
  return Object.keys(t.gears).filter((g) => /^\d+$/.test(g)).length
}

const ratioCache = new WeakMap<TransmissionConfig, Map<string, number>>()

/** Gear ratio (input ÷ output) for a gear name such as "1" or "R", remembered so the per-frame simulation doesn't re-solve it. */
export function ratioOf(t: TransmissionConfig, gear: string): number {
  let ratios = ratioCache.get(t)
  if (!ratios) ratioCache.set(t, (ratios = new Map()))
  let r = ratios.get(gear)
  if (r === undefined) ratios.set(gear, (r = gearRatio(t, gear)))
  return r
}
