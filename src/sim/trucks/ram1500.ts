import { REPRESENTATIVE_CONVERTER } from '../converter'
import { zf8hp70 } from '../transmissions/zf8hp'
import type { Truck } from '../truck'

/**
 * 2013 Ram 1500 crew cab 2WD with the 5.7 L Hemi V8 and the ZF 8HP70
 * (docs/PLAN.md Phase 3, docs/TRANSMISSION_DATA.md section 3). Ratios and
 * engaged elements are exact; the Hemi's peak power and torque and the
 * weight are published; everything else is representative.
 */
export const ram1500: Truck = {
  id: 'ram1500-2013',
  name: '2013 Ram 1500',
  transmission: zf8hp70,
  parkElements: [], // not published; Park is the mechanical pawl
  /**
   * ZF publishes no shift chart, so these are hand-picked: shift up when the
   * gearbox input reaches 1,250 / 1,700 / 3,000 / 5,300 rpm at 10 / 30 / 60 /
   * 100 % throttle (output rpm = that ÷ the gear's ratio), and shift down at
   * light throttle when it falls to 800 rpm.
   */
  shiftChart: {
    tps: [10, 30, 60, 100],
    up: {
      1: [266, 362, 639, 1129],
      2: [399, 543, 958, 1693],
      3: [594, 808, 1426, 2519],
      4: [750, 1020, 1800, 3179],
      5: [973, 1323, 2335, 4125],
      6: [1250, 1700, 3000, 5300],
      7: [1490, 2026, 3576, 6317],
    },
    down: { 2: 256, 3: 380, 4: 480, 5: 623, 6: 800, 7: 954, 8: 1199 },
  },
  // No one-way clutches, so it engine-brakes in every gear.
  engineBraking: { D: [1, 2, 3, 4, 5, 6, 7, 8] },
  // ZF: the lock-up clutch "can be applied very early on". The exact numbers are ours.
  lockup: { minGear: 2, onKmh: 20, onMaxThrottle: 0.35, offKmh: 15, offThrottle: 0.55, minSpeedRatio: 0.5 },
  // The same representative converter gives a plausible stall speed (about 2,300 rpm) with the Hemi.
  converter: REPRESENTATIVE_CONVERTER,
  idleRpm: 600,
  revLimitRpm: 5800,
  // Shaped round the published peaks: 552 N·m (407 lb-ft) at 3,950 rpm and 395 hp at 5,600 rpm.
  torqueCurve: [
    [0, 300],
    [1000, 440],
    [2000, 495],
    [3000, 525],
    [3950, 552],
    [4800, 530],
    [5600, 502],
    [6200, 440],
  ],
  engineInertia: 0.25,
  turbineInertia: 0.06,
  massKg: 2400, // crew cab 2WD, 5,235–5,302 lb
  wheelRadiusM: 0.4,
  axleRatio: 3.21,
  driveEfficiency: 0.92,
  rollingResistance: 0.012,
  dragAreaM2: 1.0, // the same as the 1993 truck, so the comparison is about engine and gearbox
  maxBrakeG: 0.8,
  tractionG: 0.5,
  // Tuned so a steady 100 km/h comes out near the EPA highway figure (about 21 US mpg).
  fuel: { efficiency: 0.36, lossTorque: [81, 0.006] },
}
