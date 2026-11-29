/**
 * Torque converter model using the standard characteristic curves, as
 * functions of speed ratio SR = turbine rpm / pump rpm:
 * - torque ratio TR: highest at stall, falling to 1.0 at the coupling point;
 * - capacity: pump torque Tp = (Np / K)² while SR is low, falling to zero as
 *   the turbine catches the pump;
 * - efficiency = SR × TR.
 *
 * The curves are representative (real ones are not published) and must be
 * labelled that way in the UI. See docs/PLAN.md section 5.
 */
export interface ConverterParams {
  /** Torque ratio at stall (SR = 0). Typically 1.5–2.5. */
  stallTorqueRatio: number
  /** Speed ratio where TR reaches 1.0 and the stator starts to freewheel. Typically 0.85–0.9. */
  couplingSpeedRatio: number
  /** K-factor in rpm / √(N·m), held while SR ≤ capacityFlatUntil. */
  kFactor: number
  /** Speed ratio up to which the K-factor stays roughly constant (about 0.6). */
  capacityFlatUntil: number
}

export interface ConverterState {
  speedRatio: number
  torqueRatio: number
  /** N·m absorbed from the engine. */
  pumpTorque: number
  /** N·m delivered to the gearbox. */
  turbineTorque: number
  efficiency: number
  /** True while the stator's one-way clutch holds (torque multiplication). */
  statorLocked: boolean
}

/** Representative values for a GM V8 with a 4L60-E. Not manufacturer data. */
export const REPRESENTATIVE_CONVERTER: ConverterParams = {
  stallTorqueRatio: 2.0,
  couplingSpeedRatio: 0.87,
  kFactor: 105,
  capacityFlatUntil: 0.6,
}

/**
 * Converter state for a pump (engine) speed and turbine (gearbox input) speed in rpm.
 * When the turbine runs faster than the pump (coasting), the oil flows the
 * other way and it acts as a plain fluid coupling driven from the turbine
 * side (representative): the pump torque is negative, so the wheels turn the
 * engine and its friction does the engine braking.
 */
export function converterState(pumpRpm: number, turbineRpm: number, p: ConverterParams): ConverterState {
  if (turbineRpm > pumpRpm && turbineRpm > 0) {
    const back = Math.max(pumpRpm, 0) / turbineRpm // the speed ratio seen from the turbine side
    const capacity = back <= p.capacityFlatUntil ? 1 : Math.max(0, (1 - back) / (1 - p.capacityFlatUntil))
    const torque = (turbineRpm / p.kFactor) ** 2 * capacity
    return {
      speedRatio: pumpRpm > 0 ? turbineRpm / pumpRpm : Infinity,
      torqueRatio: 1,
      pumpTorque: -torque,
      turbineTorque: -torque,
      efficiency: 0,
      statorLocked: false,
    }
  }
  if (pumpRpm <= 0) {
    return { speedRatio: 0, torqueRatio: p.stallTorqueRatio, pumpTorque: 0, turbineTorque: 0, efficiency: 0, statorLocked: true }
  }
  const speedRatio = Math.min(Math.max(turbineRpm / pumpRpm, 0), 1)
  const torqueRatio =
    speedRatio < p.couplingSpeedRatio
      ? p.stallTorqueRatio - (p.stallTorqueRatio - 1) * (speedRatio / p.couplingSpeedRatio)
      : 1
  const capacity =
    speedRatio <= p.capacityFlatUntil ? 1 : Math.max(0, (1 - speedRatio) / (1 - p.capacityFlatUntil))
  const pumpTorque = (pumpRpm / p.kFactor) ** 2 * capacity
  return {
    speedRatio,
    torqueRatio,
    pumpTorque,
    turbineTorque: pumpTorque * torqueRatio,
    efficiency: speedRatio * torqueRatio,
    statorLocked: speedRatio < p.couplingSpeedRatio,
  }
}
