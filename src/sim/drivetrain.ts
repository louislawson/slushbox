import { REPRESENTATIVE_CONVERTER, converterState } from './converter'
import type { ConverterParams, ConverterState } from './converter'
import { solveSpeeds } from './solver'
import { gm4l60e } from './transmissions/gm4l60e'

/**
 * The whole car, kept deliberately crude (docs/PLAN.md section 5):
 * engine → torque converter (or lock-up clutch) → 4L60-E → axle → wheels → vehicle.
 *
 * Gear ratios and which elements are engaged are exact (TRANSMISSION_DATA.md).
 * Shift points come from the ATSG 1993 4L60-E shift speed chart. The engine,
 * vehicle and converter numbers are representative, not manufacturer data,
 * and the UI must say so.
 */

export type Selector = 'P' | 'R' | 'N' | 'D'
export type Gear = 1 | 2 | 3 | 4
export type LockupMode = 'auto' | 'on' | 'off'
export type Phase = 'Idle' | 'Stall' | 'Pulling away' | 'Coupling' | 'Locked'

export interface DriveInputs {
  /** 0 to 1. */
  throttle: number
  /** 0 to 1. */
  brake: number
  selector: Selector
  lockup: LockupMode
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
}

export interface DrivetrainParams {
  converter: ConverterParams
  idleRpm: number
  revLimitRpm: number
  /** Full-throttle torque curve: [rpm, N·m], representative of a 1990s GM 5.7 L V8. */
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
  /** Most force the rear tyres can put down, as a share of the car's weight. */
  tractionG: number
  /** Gear ratios, input ÷ output (worked out by the solver from the 4L60-E's teeth). */
  ratios: Record<Gear | 'R', number>
}

const ratioOf = (gear: string) => {
  const r = solveSpeeds(gm4l60e, gm4l60e.gears[gear])
  return 1 / r.shafts[gm4l60e.output]
}

export const REPRESENTATIVE_DRIVETRAIN: DrivetrainParams = {
  converter: REPRESENTATIVE_CONVERTER,
  idleRpm: 650,
  revLimitRpm: 5200,
  torqueCurve: [
    [0, 200],
    [1000, 330],
    [2000, 385],
    [2800, 407],
    [3600, 390],
    [4400, 340],
    [5000, 290],
    [5600, 240],
  ],
  engineInertia: 0.25,
  turbineInertia: 0.06,
  massKg: 2000,
  wheelRadiusM: 0.36,
  axleRatio: 3.42,
  driveEfficiency: 0.92,
  rollingResistance: 0.013,
  dragAreaM2: 1.0,
  maxBrakeG: 0.8,
  tractionG: 0.5,
  ratios: { 1: ratioOf('1'), 2: ratioOf('2'), 3: ratioOf('3'), 4: ratioOf('4'), R: ratioOf('R') },
}

/**
 * ATSG 1993 Hydra-Matic 4L60-E shift speed chart, 5.7 L (L05), C10/G body,
 * 3.42 axle. Speeds are transmission output shaft rpm at each throttle
 * opening (TPS %). Infinity marks "shift not available at this TPS".
 */
const CHART = {
  tps: [10, 20, 30, 40, 50],
  up: {
    1: [466, 678, 762, 889, 953],
    2: [847, 1228, 1440, 1652, 1800],
    3: [1270, 1567, 2054, Infinity, Infinity],
  } as Record<1 | 2 | 3, number[]>,
  /** Downshift speeds at 0-10 % throttle. */
  down: { 4: 1122, 3: 762, 2: 381 } as Record<2 | 3 | 4, number>,
}

/** Output rpm above which the gearbox shifts up out of `gear`. */
export function upshiftSpeed(gear: 1 | 2 | 3, tps: number): number {
  const row = CHART.up[gear]
  const t = CHART.tps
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
export function downshiftSpeed(gear: 2 | 3 | 4, tps: number): number {
  const chart = CHART.down[gear]
  if (tps <= 10) return chart
  const up = upshiftSpeed((gear - 1) as 1 | 2 | 3, tps)
  return Number.isFinite(up) ? Math.max(chart, up * 0.75) : Infinity
}

const RPM_TO_RAD = (2 * Math.PI) / 60
const G = 9.81
const AIR = 1.2
const SHIFT_DWELL = 0.8
const LOCKUP_ON_KMH = 55
const LOCKUP_OFF_KMH = 45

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

export function initialState(): DriveState {
  return { engineRpm: 650, turbineRpm: 0, speed: 0, gear: 1, lockupEngaged: false, shiftTimer: 0, selector: 'D' }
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
function engineTorque(rpm: number, throttle: number, p: DrivetrainParams): number {
  const friction = 12 + 0.008 * rpm
  if (rpm > p.revLimitRpm) return -friction
  const idle = Math.min(120, Math.max(0, 0.4 * (p.idleRpm - rpm) + 20))
  // Progressive pedal: real throttles give proportionally more torque early in their travel.
  const pedal = 1 - (1 - throttle) ** 2
  return pedal * interpolate(p.torqueCurve, rpm) + idle - friction
}

const outputRpmOf = (speed: number, p: DrivetrainParams) => (Math.abs(speed) / p.wheelRadiusM / RPM_TO_RAD) * p.axleRatio

/** Overall ratio engine-side ÷ wheels for the current selector and gear (0 when not driving). */
function overallRatio(selector: Selector, gear: Gear, p: DrivetrainParams): number {
  if (selector === 'D') return p.ratios[gear] * p.axleRatio
  if (selector === 'R') return p.ratios.R * p.axleRatio // negative: wheels turn backwards
  return 0
}

/**
 * Advance the car by `dt` seconds. Pure function: returns a new state.
 * Uses small fixed sub-steps so the converter maths stays stable.
 */
export function simulate(state: DriveState, inp: DriveInputs, dt: number, p = REPRESENTATIVE_DRIVETRAIN): DriveState {
  let s = { ...state }

  // Selector change: pick a sensible gear when going into Drive.
  const selector = effectiveSelector(inp.selector, s.speed)
  if (selector !== s.selector) {
    if (selector === 'D') s.gear = gearForSpeed(outputRpmOf(s.speed, p), inp.throttle * 100)
    s.lockupEngaged = false
    s.selector = selector
  }

  const steps = Math.max(1, Math.ceil(dt / 0.004))
  for (let i = 0; i < steps; i++) s = physicsStep(s, inp, dt / steps, p)
  s = shiftLogic(s, inp, dt, p)
  s = lockupLogic(s, inp)
  return s
}

function gearForSpeed(outRpm: number, tps: number): Gear {
  let g: Gear = 1
  while (g < 4 && outRpm > upshiftSpeed(g as 1 | 2 | 3, tps)) g = (g + 1) as Gear
  return g
}

function physicsStep(s: DriveState, inp: DriveInputs, dt: number, p: DrivetrainParams): DriveState {
  const gr = overallRatio(s.selector, s.gear, p)
  const m = p.massKg
  const resist = (v: number) => p.rollingResistance * m * G * Math.sign(v) + 0.5 * AIR * p.dragAreaM2 * v * Math.abs(v)
  const brakeForce = inp.brake * p.maxBrakeG * m * G
  const traction = p.tractionG * m * G
  let { engineRpm, turbineRpm, speed } = s

  if (s.selector === 'P' || s.selector === 'N') {
    // Gearbox input is free: the turbine just spins up with the engine.
    const conv = converterState(engineRpm, turbineRpm, p.converter)
    const we = engineRpm * RPM_TO_RAD + ((engineTorque(engineRpm, inp.throttle, p) - conv.pumpTorque) / p.engineInertia) * dt
    const wt = turbineRpm * RPM_TO_RAD + ((conv.turbineTorque - (0.5 + 0.002 * turbineRpm)) / p.turbineInertia) * dt
    engineRpm = Math.max(0, we / RPM_TO_RAD)
    turbineRpm = Math.max(0, wt / RPM_TO_RAD)
    speed = s.selector === 'P' ? 0 : coast(speed, 0, brakeForce, resist, m, dt)
    return { ...s, engineRpm, turbineRpm, speed }
  }

  if (s.lockupEngaged) {
    // Lock-up clutch closed: engine, turbine and wheels turn together.
    const te = engineTorque(engineRpm, inp.throttle, p)
    const drive = clamp((te * gr * p.driveEfficiency) / p.wheelRadiusM, traction)
    const mEq = m + p.engineInertia * (gr / p.wheelRadiusM) ** 2
    speed = coast(speed, drive, brakeForce, resist, mEq, dt)
    turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
    return { ...s, speed, turbineRpm, engineRpm: turbineRpm }
  }

  // Converter slipping: engine and car are linked only through the oil.
  turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
  const conv = converterState(engineRpm, turbineRpm, p.converter)
  const we = engineRpm * RPM_TO_RAD + ((engineTorque(engineRpm, inp.throttle, p) - conv.pumpTorque) / p.engineInertia) * dt
  engineRpm = Math.max(0, we / RPM_TO_RAD)
  const drive = clamp((conv.turbineTorque * gr * p.driveEfficiency) / p.wheelRadiusM, traction)
  speed = coast(speed, drive, brakeForce, resist, m, dt)
  turbineRpm = (speed / p.wheelRadiusM) * (gr / RPM_TO_RAD)
  return { ...s, engineRpm, turbineRpm, speed }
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

function shiftLogic(s: DriveState, inp: DriveInputs, dt: number, p: DrivetrainParams): DriveState {
  const next = { ...s, shiftTimer: Math.max(0, s.shiftTimer - dt) }
  if (s.selector !== 'D' || next.shiftTimer > 0) return next
  const tps = inp.throttle * 100
  const out = outputRpmOf(s.speed, p)
  const turbineIn = (g: Gear) => out * p.ratios[g]
  const shift = (gear: Gear) => ({ ...next, gear, shiftTimer: SHIFT_DWELL, lockupEngaged: false })

  if (s.gear < 4) {
    const overRev = turbineIn(s.gear) > p.revLimitRpm - 200
    if (out > upshiftSpeed(s.gear as 1 | 2 | 3, tps) || overRev) return shift((s.gear + 1) as Gear)
  }
  if (s.gear > 1) {
    const lower = (s.gear - 1) as Gear
    const safe = turbineIn(lower) < p.revLimitRpm - 400
    if (out < downshiftSpeed(s.gear as 2 | 3 | 4, tps) && safe) return shift(lower)
  }
  return next
}

function lockupLogic(s: DriveState, inp: DriveInputs): DriveState {
  const driving = s.selector === 'D' || s.selector === 'R'
  const kmh = Math.abs(s.speed) * 3.6
  let want = s.lockupEngaged
  if (!driving || inp.lockup === 'off') want = false
  else if (inp.lockup === 'on') want = true
  else if (!s.lockupEngaged) {
    const sr = s.engineRpm > 0 ? s.turbineRpm / s.engineRpm : 0
    want = s.selector === 'D' && s.gear >= 3 && inp.throttle <= 0.35 && inp.brake === 0 && kmh >= LOCKUP_ON_KMH && sr >= 0.8
  } else {
    want = !(s.gear < 3 || inp.throttle > 0.55 || inp.brake > 0 || kmh < LOCKUP_OFF_KMH)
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
  /** Engaged elements of the 4L60-E right now. */
  engaged: string[]
  /** Every gearbox shaft's speed in rpm (input = turbine). */
  shafts: Record<string, number>
}

/** Everything the screen needs to show, worked out from the state. */
export function readout(s: DriveState, inp: DriveInputs, p = REPRESENTATIVE_DRIVETRAIN): DriveReadout {
  const selector = effectiveSelector(inp.selector, s.speed)
  const locked = s.lockupEngaged
  const conv: ConverterState = locked
    ? { speedRatio: 1, torqueRatio: 1, pumpTorque: 0, turbineTorque: 0, efficiency: 1, statorLocked: false }
    : converterState(s.engineRpm, s.turbineRpm, p.converter)
  const heatKw = locked
    ? 0
    : Math.max(0, (conv.pumpTorque * s.engineRpm - conv.turbineTorque * Math.max(0, s.turbineRpm)) * RPM_TO_RAD) / 1000

  let phase: Phase
  if (locked) phase = 'Locked'
  else if (inp.throttle < 0.05 && s.engineRpm < 900) phase = 'Idle'
  else if ((selector === 'D' || selector === 'R') && conv.speedRatio < 0.1) phase = 'Stall'
  else if (conv.statorLocked) phase = 'Pulling away'
  else phase = 'Coupling'

  const engaged =
    selector === 'D'
      ? gm4l60e.gears[String(s.gear)]
      : selector === 'R'
        ? gm4l60e.gears.R
        : selector === 'P'
          ? ['loRev'] // ATSG chart: lo/reverse clutch applied in Park
          : []

  const driving = selector === 'D' || selector === 'R'
  const solved = driving ? solveSpeeds(gm4l60e, engaged, s.turbineRpm) : null
  const shafts =
    solved && solved.determined
      ? solved.shafts
      : Object.fromEntries(Object.keys(gm4l60e.shafts).map((k) => [k, k === 'input' ? s.turbineRpm : 0]))

  const kmh = s.speed * 3.6
  return {
    gearLabel: selector === 'D' ? String(s.gear) : selector,
    engineRpm: s.engineRpm,
    turbineRpm: s.turbineRpm,
    outputRpm: outputRpmOf(s.speed, p),
    speedKmh: kmh,
    speedMph: kmh / 1.609344,
    phase,
    converter: conv,
    heatKw,
    engaged,
    shafts,
  }
}
