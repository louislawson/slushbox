import { converterState } from './converter'
import type { ConverterParams, ConverterState } from './converter'
import { solveSpeeds } from './solver'
import { forwardGears, ratioOf } from './truck'
import type { ManualRange, ShiftChart, Truck } from './truck'
import { c1500 } from './trucks/c1500'

/**
 * The whole truck, kept deliberately crude (docs/PLAN.md section 5):
 * engine → torque converter (or lock-up clutch) → gearbox → axle → wheels → vehicle.
 * Every function takes the truck's settings (src/sim/trucks), defaulting to
 * the 1993 C1500.
 *
 * Gear ratios and which elements are engaged are exact (TRANSMISSION_DATA.md).
 * The engine, vehicle and converter numbers are representative, not
 * manufacturer data, and the UI must say so.
 */

/** Lever positions. 3, 2 and 1 exist only on trucks with `ranges` (the 4L60-E). */
export type Selector = 'P' | 'R' | 'N' | 'D' | ManualRange
/** Forward gear number, 1 upwards. */
export type Gear = number
export type LockupMode = 'auto' | 'on' | 'off'
/** A broken converter part to explore (docs/PLAN.md Phase 4). */
export type ConverterFault = 'none' | 'statorFreewheel' | 'lockupDead'
export type Phase = 'Idle' | 'Stall' | 'Pulling away' | 'Coupling' | 'Locked'

export interface DriveInputs {
  /** 0 to 1. */
  throttle: number
  /** 0 to 1. */
  brake: number
  selector: Selector
  lockup: LockupMode
  /** Defaults to 'none'. */
  fault?: ConverterFault
}

export interface DriveState {
  engineRpm: number
  /** Turbine = gearbox input shaft. */
  turbineRpm: number
  /** Metres per second; negative when going backwards. */
  speed: number
  gear: Gear
  lockupEngaged: boolean
  /** Seconds before another shift is allowed (stops gear hunting). */
  shiftTimer: number
  selector: Selector
  /** A one-way clutch is overrunning: the wheels coast, cut off from the engine. */
  freewheeling: boolean
}

/** D, 3, 2 and 1 all drive forwards. */
export const isForward = (sel: Selector) => sel === 'D' || sel === '3' || sel === '2' || sel === '1'

/** Lowest and highest gear a lever position allows. */
function gearRange(sel: Selector, p: Truck): { lowest: number; highest: number } {
  const rule = sel === '3' || sel === '2' || sel === '1' ? p.ranges?.[sel] : undefined
  return rule ?? { lowest: 1, highest: forwardGears(p.transmission) }
}

/** Can this gear engine-brake in this lever position? */
function engineBrakes(sel: Selector, gear: Gear, p: Truck): boolean {
  if (!isForward(sel)) return true
  const key = sel as 'D' | ManualRange
  return (p.engineBraking[key] ?? p.engineBraking.D ?? []).includes(gear)
}

/** Output rpm above which the gearbox shifts up out of `gear`. */
export function upshiftSpeed(gear: Gear, tps: number, chart: ShiftChart = c1500.shiftChart): number {
  const row = chart.up[gear]
  const t = chart.tps
  if (tps <= t[0]) return row[0]
  if (tps >= t[t.length - 1]) return row[row.length - 1]
  const exact = t.indexOf(tps)
  if (exact >= 0) return row[exact]
  const i = t.findIndex((x) => x > tps) - 1
  const [a, b] = [row[i], row[i + 1]]
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity // no shift beyond the last listed column
  return a + ((b - a) * (tps - t[i])) / (t[i + 1] - t[i])
}

/**
 * Output rpm below which the gearbox shifts down out of `gear`. The chart
 * only lists light-throttle downshifts; at more throttle we use three
 * quarters of the matching upshift speed (representative), which always
 * leaves a gap so the gearbox doesn't hunt.
 */
export function downshiftSpeed(gear: Gear, tps: number, chart: ShiftChart = c1500.shiftChart): number {
  const light = chart.down[gear]
  if (tps <= chart.tps[0]) return light
  const up = upshiftSpeed(gear - 1, tps, chart)
  return Number.isFinite(up) ? Math.max(light, up * 0.75) : Infinity
}

const RPM_TO_RAD = (2 * Math.PI) / 60
/** Usable energy in a litre of petrol, in joules (lower heating value, about 32 MJ/L). */
const PETROL_J_PER_L = 32e6
/** Below this speed (km/h) fuel is shown per hour, not per 100 km. */
const FUEL_PER_DISTANCE_KMH = 5
const G = 9.81
const AIR = 1.2
const SHIFT_DWELL = 0.8

/**
 * A freewheeling stator can't turn the oil round, so there's no torque
 * multiplication, and the converter acts as a plain fluid coupling that
 * grips harder at stall: real stall tests read about 350–500 rpm low.
 * Scaling the K-factor gives that drop (representative).
 */
const FREEWHEEL_K_SCALE = 0.8

/** The converter as it behaves with the given fault. */
function converterFor(p: Truck, fault: ConverterFault = 'none'): ConverterParams {
  if (fault !== 'statorFreewheel') return p.converter
  return { ...p.converter, stallTorqueRatio: 1, kFactor: p.converter.kFactor * FREEWHEEL_K_SCALE }
}

/** Above this speed (m/s, about 5 km/h) the gearbox won't go into Reverse or Park. */
const REVERSE_PARK_LIMIT = 1.5

/**
 * What the gearbox actually does with the lever position: Reverse only engages
 * once the car has (almost) stopped rolling forwards, and Park once it has
 * (almost) stopped. Until then it acts like Neutral.
 */
export function effectiveSelector(requested: Selector, speed: number): Selector {
  if (requested === 'R' && speed > REVERSE_PARK_LIMIT) return 'N' // still rolling forwards
  if (requested === 'P' && Math.abs(speed) > REVERSE_PARK_LIMIT) return 'N'
  return requested
}

export function initialState(p: Truck = c1500): DriveState {
  return { engineRpm: p.idleRpm, turbineRpm: 0, speed: 0, gear: 1, lockupEngaged: false, shiftTimer: 0, selector: 'D', freewheeling: false }
}

function interpolate(curve: Array<[number, number]>, x: number): number {
  if (x <= curve[0][0]) return curve[0][1]
  for (let i = 1; i < curve.length; i++) {
    if (x <= curve[i][0]) {
      const [x0, y0] = curve[i - 1]
      const [x1, y1] = curve[i]
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return curve[curve.length - 1][1]
}

/** Net engine torque: throttle × full-load curve, plus the idle controller, minus internal friction. */
function engineTorque(rpm: number, throttle: number, p: Truck): number {
  const friction = 12 + 0.008 * rpm
  if (rpm > p.revLimitRpm) return -friction
  const idle = Math.min(120, Math.max(0, 0.4 * (p.idleRpm - rpm) + 20))
  // Progressive pedal: real throttles give proportionally more torque early in their travel.
  const pedal = 1 - (1 - throttle) ** 2
  return pedal * interpolate(p.torqueCurve, rpm) + idle - friction
}

const outputRpmOf = (speed: number, p: Truck) => (Math.abs(speed) / p.wheelRadiusM / RPM_TO_RAD) * p.axleRatio

/** Overall ratio engine-side ÷ wheels for the current selector and gear (0 when not driving). */
function overallRatio(selector: Selector, gear: Gear, p: Truck): number {
  if (isForward(selector)) return ratioOf(p.transmission, String(gear)) * p.axleRatio
  if (selector === 'R') return ratioOf(p.transmission, 'R') * p.axleRatio // negative: wheels turn backwards
  return 0
}

/**
 * Advance the car by `dt` seconds. Pure function: returns a new state.
 * Uses small fixed sub-steps so the converter maths stays stable.
 */
export function simulate(state: DriveState, inp: DriveInputs, dt: number, p: Truck = c1500): DriveState {
  let s = { ...state }

  // Selector change: pick a sensible gear when going into a forward range from P, R or N.
  // Moving between D, 3, 2 and 1 keeps the gear; the shift logic steps down when it's safe.
  const selector = effectiveSelector(inp.selector, s.speed)
  if (selector !== s.selector) {
    if (isForward(selector) && !isForward(s.selector)) {
      const { lowest, highest } = gearRange(selector, p)
      s.gear = Math.min(highest, Math.max(lowest, gearForSpeed(outputRpmOf(s.speed, p), inp.throttle * 100, p)))
    }
    s.lockupEngaged = false
    s.selector = selector
  }

  const steps = Math.max(1, Math.ceil(dt / 0.004))
  for (let i = 0; i < steps; i++) s = physicsStep(s, inp, dt / steps, p)
  s = shiftLogic(s, inp, dt, p)
  s = lockupLogic(s, inp, p)
  return s
}

function gearForSpeed(outRpm: number, tps: number, p: Truck): Gear {
  const top = forwardGears(p.transmission)
  let g = 1
  while (g < top && outRpm > upshiftSpeed(g, tps, p.shiftChart)) g++
  return g
}

function physicsStep(s: DriveState, inp: DriveInputs, dt: number, p: Truck): DriveState {
  const gr = overallRatio(s.selector, s.gear, p)
  const m = p.massKg
  const resist = (v: number) => p.rollingResistance * m * G * Math.sign(v) + 0.5 * AIR * p.dragAreaM2 * v * Math.abs(v)
  const brakeForce = inp.brake * p.maxBrakeG * m * G
  const traction = p.tractionG * m * G
  let { engineRpm, turbineRpm, speed } = s

  if (s.selector === 'P' || s.selector === 'N') {
    // Gearbox input is free: the turbine just spins up with the engine.
    const conv = converterState(engineRpm, turbineRpm, converterFor(p, inp.fault))
    const we = engineRpm * RPM_TO_RAD + ((engineTorque(engineRpm, inp.throttle, p) - conv.pumpTorque) / p.engineInertia) * dt
    const wt = turbineRpm * RPM_TO_RAD + ((conv.turbineTorque - (0.5 + 0.002 * turbineRpm)) / p.turbineInertia) * dt
    engineRpm = Math.max(0, we / RPM_TO_RAD)
    turbineRpm = Math.max(0, wt / RPM_TO_RAD)
    speed = s.selector === 'P' ? 0 : coast(speed, 0, brakeForce, resist, m, dt)
    return { ...s, engineRpm, turbineRpm, speed, freewheeling: false }
  }

  // Lifting off in a gear that can't engine-brake: a one-way clutch overruns, so
  // the wheels coast on their own and the engine and turbine spin down as in Neutral.
  const gearTurbine = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
  const wouldPullEngine = s.lockupEngaged ? engineTorque(engineRpm, inp.throttle, p) < 0 : gearTurbine > engineRpm
  if (isForward(s.selector) && speed > 0 && wouldPullEngine && !engineBrakes(s.selector, s.gear, p)) {
    const conv = converterState(engineRpm, turbineRpm, converterFor(p, inp.fault))
    const we = engineRpm * RPM_TO_RAD + ((engineTorque(engineRpm, inp.throttle, p) - conv.pumpTorque) / p.engineInertia) * dt
    const wt = turbineRpm * RPM_TO_RAD + ((conv.turbineTorque - (0.5 + 0.002 * turbineRpm)) / p.turbineInertia) * dt
    engineRpm = Math.max(0, we / RPM_TO_RAD)
    turbineRpm = Math.min(gearTurbine, Math.max(0, wt / RPM_TO_RAD)) // can't outrun the gear it's freewheeling from
    speed = coast(speed, 0, brakeForce, resist, m, dt)
    return { ...s, engineRpm, turbineRpm, speed, lockupEngaged: false, freewheeling: true }
  }

  if (s.lockupEngaged) {
    // Lock-up clutch closed: engine, turbine and wheels turn together.
    const te = engineTorque(engineRpm, inp.throttle, p)
    const drive = clamp((te * gr * p.driveEfficiency) / p.wheelRadiusM, traction)
    const mEq = m + p.engineInertia * (gr / p.wheelRadiusM) ** 2
    speed = coast(speed, drive, brakeForce, resist, mEq, dt)
    turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
    return { ...s, speed, turbineRpm, engineRpm: turbineRpm, freewheeling: false }
  }

  // Converter slipping: engine and car are linked only through the oil.
  turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
  const conv = converterState(engineRpm, turbineRpm, converterFor(p, inp.fault))
  const we = engineRpm * RPM_TO_RAD + ((engineTorque(engineRpm, inp.throttle, p) - conv.pumpTorque) / p.engineInertia) * dt
  engineRpm = Math.max(0, we / RPM_TO_RAD)
  const drive = clamp((conv.turbineTorque * gr * p.driveEfficiency) / p.wheelRadiusM, traction)
  speed = coast(speed, drive, brakeForce, resist, m, dt)
  turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
  return { ...s, engineRpm, turbineRpm, speed, freewheeling: false }
}

const clamp = (f: number, limit: number) => Math.max(-limit, Math.min(limit, f))

/**
 * Move the car under a drive force, with brakes and rolling resistance that
 * oppose motion but never push it backwards, and hold it still when stopped.
 */
function coast(
  v: number,
  drive: number,
  brake: number,
  resist: (v: number) => number,
  mass: number,
  dt: number,
): number {
  const roll = Math.abs(resist(1e-9)) // rolling resistance size at walking pace
  if (Math.abs(v) < 0.05) {
    if (Math.abs(drive) <= brake + roll) return 0
    const net = drive - Math.sign(drive) * (brake + roll)
    return v + (net / mass) * dt
  }
  const net = drive - resist(v) - Math.sign(v) * brake
  const next = v + (net / mass) * dt
  // Brakes and friction can stop the car but not reverse it.
  if (Math.sign(next) !== Math.sign(v) && Math.sign(drive) !== Math.sign(next)) return 0
  return next
}

function shiftLogic(s: DriveState, inp: DriveInputs, dt: number, p: Truck): DriveState {
  const next = { ...s, shiftTimer: Math.max(0, s.shiftTimer - dt) }
  if (!isForward(s.selector) || next.shiftTimer > 0) return next
  const tps = inp.throttle * 100
  const out = outputRpmOf(s.speed, p)
  const turbineIn = (g: Gear) => out * ratioOf(p.transmission, String(g))
  const safe = (g: Gear) => turbineIn(g) < p.revLimitRpm - 400
  const shift = (gear: Gear) => ({ ...next, gear, shiftTimer: SHIFT_DWELL, lockupEngaged: false })
  const { lowest, highest } = gearRange(s.selector, p)

  // A lower lever position: below the range's lowest gear go up to it; above its
  // highest step down one gear at a time, as soon as that won't over-rev.
  if (s.gear < lowest) return shift(lowest)
  if (s.gear > highest) return safe(s.gear - 1) ? shift(s.gear - 1) : next

  const overRev = turbineIn(s.gear) > p.revLimitRpm - 200
  // At the range's top gear only the over-rev guard can shift up (the chart: 2nd above about 50 km/h in 1).
  if (s.gear < forwardGears(p.transmission) && (overRev || (s.gear < highest && out > upshiftSpeed(s.gear, tps, p.shiftChart)))) {
    return shift(s.gear + 1)
  }
  // Shift down as many gears as the chart asks for at once (a kickdown can skip gears), never over-revving.
  let lower = s.gear
  while (lower > lowest && out < downshiftSpeed(lower, tps, p.shiftChart) && safe(lower - 1)) lower--
  if (lower < s.gear) return shift(lower)
  return next
}

function lockupLogic(s: DriveState, inp: DriveInputs, p: Truck): DriveState {
  const rule = p.lockup
  const driving = isForward(s.selector) || s.selector === 'R'
  const kmh = Math.abs(s.speed) * 3.6
  let want = s.lockupEngaged
  // No lock-up clutch at all, or a freewheeling gearbox with nothing to lock up to.
  if (!rule || !driving || inp.lockup === 'off' || inp.fault === 'lockupDead' || s.freewheeling) want = false
  else if (inp.lockup === 'on') want = true
  else if (!s.lockupEngaged) {
    const sr = s.engineRpm > 0 ? s.turbineRpm / s.engineRpm : 0
    want =
      s.selector === 'D' && s.gear >= rule.minGear && inp.throttle <= rule.onMaxThrottle && inp.brake === 0 && kmh >= rule.onKmh && sr >= rule.minSpeedRatio
  } else {
    want = !(s.gear < rule.minGear || inp.throttle > rule.offThrottle || inp.brake > 0 || kmh < rule.offKmh)
  }
  // Never lock the engine below a safe speed: it would stall.
  if (want && Math.abs(s.turbineRpm) < 900) want = false
  if (want === s.lockupEngaged) return s
  return want ? { ...s, lockupEngaged: true, engineRpm: s.turbineRpm } : { ...s, lockupEngaged: false }
}

export interface DriveReadout {
  gearLabel: string
  engineRpm: number
  turbineRpm: number
  outputRpm: number
  speedKmh: number
  speedMph: number
  phase: Phase
  converter: ConverterState
  /** Power turned into heat in the converter's oil, in kW (zero when locked up). */
  heatKw: number
  /** Power the engine is putting out at the flywheel, in kW. */
  engineKw: number
  /** Fuel burnt, in litres per hour. */
  fuelLph: number
  /** Fuel use per distance while moving; null below walking pace. */
  fuelL100km: number | null
  fuelMpgUs: number | null
  /** With the throttle closed and moving: is the engine braking, or is a one-way clutch letting the wheels run free? */
  coasting: 'engineBraking' | 'freewheeling' | null
  /** The gearbox's engaged elements right now (including any a lever position adds). */
  engaged: string[]
  /** The elements actually carrying the drive: `engaged` without the extras that only back them up. */
  loadPath: string[]
  /** Every gearbox shaft's speed in rpm (input = turbine). */
  shafts: Record<string, number>
}

/** Everything the screen needs to show, worked out from the state. */
export function readout(s: DriveState, inp: DriveInputs, p: Truck = c1500): DriveReadout {
  const selector = effectiveSelector(inp.selector, s.speed)
  const locked = s.lockupEngaged
  const conv: ConverterState = locked
    ? { speedRatio: 1, torqueRatio: 1, pumpTorque: 0, turbineTorque: 0, efficiency: 1, statorLocked: false }
    : converterState(s.engineRpm, s.turbineRpm, converterFor(p, inp.fault))
  // A freewheeling stator spins along with the oil instead of holding.
  if (inp.fault === 'statorFreewheel') conv.statorLocked = false
  const heatKw = locked
    ? 0
    : Math.max(0, (conv.pumpTorque * s.engineRpm - conv.turbineTorque * Math.max(0, s.turbineRpm)) * RPM_TO_RAD) / 1000

  let phase: Phase
  if (locked) phase = 'Locked'
  else if (inp.throttle < 0.05 && s.engineRpm < 900) phase = 'Idle'
  else if ((isForward(selector) || selector === 'R') && conv.speedRatio < 0.1) phase = 'Stall'
  else if (conv.speedRatio < p.converter.couplingSpeedRatio) phase = 'Pulling away'
  else phase = 'Coupling'

  const box = p.transmission
  const forward = isForward(selector)
  const gearElements = forward ? box.gears[String(s.gear)] : selector === 'R' ? box.gears.R : selector === 'P' ? p.parkElements : []
  // While freewheeling the one-way clutch isn't holding, so it isn't shown or solved as engaged.
  const freeEl = s.freewheeling ? p.freewheelElement?.[s.gear] : undefined
  const solveWith = freeEl ? gearElements.filter((e) => e !== freeEl) : gearElements
  const range = selector === '3' || selector === '2' || selector === '1' ? p.ranges?.[selector] : undefined
  const engaged = [...solveWith, ...(range?.extra[s.gear] ?? [])]

  const driving = forward || selector === 'R'
  const solved = driving ? solveSpeeds(box, solveWith, s.turbineRpm, freeEl ? outputRpmOf(s.speed, p) : undefined) : null
  const shafts =
    solved && solved.determined
      ? solved.shafts
      : Object.fromEntries(Object.keys(box.shafts).map((k) => [k, k === box.input ? s.turbineRpm : 0]))

  const kmh = s.speed * 3.6
  const coasting =
    !forward || inp.throttle > 0.02 || Math.abs(kmh) < 3
      ? null
      : s.freewheeling
        ? 'freewheeling'
        : (locked ? engineTorque(s.engineRpm, inp.throttle, p) < 0 : s.turbineRpm > s.engineRpm)
          ? 'engineBraking'
          : null
  // Willans line: fuel power = (flywheel power + friction and pumping) ÷ efficiency.
  const w = s.engineRpm * RPM_TO_RAD
  const flywheelW = Math.max(0, engineTorque(s.engineRpm, inp.throttle, p)) * w
  const [a, b] = p.fuel.lossTorque
  const fuelLph = (((flywheelW + (a + b * s.engineRpm) * w) / p.fuel.efficiency) * 3600) / PETROL_J_PER_L
  const moving = Math.abs(kmh) >= FUEL_PER_DISTANCE_KMH
  const fuelL100km = moving ? (fuelLph / Math.abs(kmh)) * 100 : null
  return {
    gearLabel: forward ? String(s.gear) : selector,
    engineRpm: s.engineRpm,
    turbineRpm: s.turbineRpm,
    outputRpm: outputRpmOf(s.speed, p),
    speedKmh: kmh,
    speedMph: kmh / 1.609344,
    phase,
    converter: conv,
    heatKw,
    engineKw: flywheelW / 1000,
    fuelLph,
    fuelL100km,
    fuelMpgUs: fuelL100km ? 235.215 / fuelL100km : null,
    coasting,
    engaged,
    loadPath: solveWith,
    shafts,
  }
}
