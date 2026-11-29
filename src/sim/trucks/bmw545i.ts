import { REPRESENTATIVE_CONVERTER } from '../converter'
import { zf6hp26 } from '../transmissions/zf6hp26'
import type { Truck } from '../truck'

/**
 * 2005 BMW 545i (E60) with the 4.4 L N62 V8 and the ZF 6HP26 (docs/PLAN.md
 * Phase 7, docs/TRANSMISSION_DATA.md section 3). Ratios and applied elements
 * are exact; engine peaks, weight and final drive are published; the rest is
 * representative. It's a car, not a pickup, so its fuel figure can't be
 * compared directly with the trucks'.
 */
export const bmw545i: Truck = {
  id: 'bmw545i-2005',
  name: '2005 BMW 545i',
  transmission: zf6hp26,
  parkElements: [], // Park is the mechanical pawl
  /**
   * ATSG gives no shift chart, so these are hand-picked like the 8HP's: shift up
   * when the gearbox input reaches 1,300 / 1,900 / 3,600 / 6,100 rpm at 10 / 30 /
   * 60 / 100 % throttle (output rpm = that ÷ the gear's ratio), and shift down at
   * light throttle when it falls to 700 rpm.
   */
  shiftChart: {
    tps: [10, 30, 60, 100],
    up: {
      1: [312, 456, 863, 1462],
      2: [556, 812, 1538, 2607],
      3: [855, 1249, 2367, 4011],
      4: [1137, 1662, 3150, 5337],
      5: [1499, 2191, 4152, 7036],
    },
    down: { 2: 299, 3: 460, 4: 612, 5: 807, 6: 1013 },
  },
  // No one-way clutches (ATSG: "does not use any free wheel devices"), so every gear engine-brakes.
  engineBraking: { D: [1, 2, 3, 4, 5, 6] },
  /**
   * The real lock-up slips from 2nd to 6th and only fully applies from 80 km/h
   * (ATSG). Here it's on/off: from 2nd above about 30 km/h at light throttle,
   * off below 20 km/h or near full throttle (representative).
   */
  lockup: { minGear: 2, onKmh: 30, onMaxThrottle: 0.35, offKmh: 20, offThrottle: 0.55, minSpeedRatio: 0.5 },
  converter: REPRESENTATIVE_CONVERTER,
  idleRpm: 650,
  revLimitRpm: 6500,
  // Shaped round the published peaks: 450 N·m at 3,600 rpm and 245 kW (333 PS) at 6,100 rpm.
  torqueCurve: [
    [0, 290],
    [1000, 360],
    [2000, 410],
    [3000, 440],
    [3600, 450],
    [4500, 435],
    [5500, 405],
    [6100, 384],
    [6600, 340],
  ],
  engineInertia: 0.2,
  turbineInertia: 0.06,
  massKg: 1700, // automatic, BMW US brochure
  wheelRadiusM: 0.33, // 245/45 R17
  axleRatio: 3.38, // automatic final drive, BMW 2005 spec sheet
  driveEfficiency: 0.92,
  rollingResistance: 0.01,
  dragAreaM2: 0.63, // Cd about 0.28 × about 2.25 m² frontal area
  maxBrakeG: 0.9,
  tractionG: 0.6,
  // Tuned so a steady 100 km/h comes out near the EPA highway figure (about 22 US mpg).
  fuel: { efficiency: 0.34, lossTorque: [82, 0.006] },
}
