import { REPRESENTATIVE_CONVERTER } from '../converter'
import { gm4l60e } from '../transmissions/gm4l60e'
import type { Truck } from '../truck'

/**
 * 1993 Chevrolet C1500 with the 5.7 L L05 V8 and the 4L60-E (docs/PLAN.md
 * section 5). Ratios and engaged elements are exact; shift points come from
 * the ATSG 1993 chart; the engine, vehicle and converter numbers are
 * representative.
 */
export const c1500: Truck = {
  id: 'c1500-1993',
  name: '1993 Chevrolet C1500',
  transmission: gm4l60e,
  parkElements: ['loRev'], // ATSG chart: lo/reverse clutch applied in Park
  /**
   * ATSG 1993 Hydra-Matic 4L60-E shift speed chart, 5.7 L (L05), C10/G body,
   * 3.42 axle. Light-throttle downshifts only; the simulation works out the rest.
   */
  shiftChart: {
    tps: [10, 20, 30, 40, 50],
    up: {
      1: [466, 678, 762, 889, 953],
      2: [847, 1228, 1440, 1652, 1800],
      3: [1270, 1567, 2054, Infinity, Infinity],
    },
    down: { 4: 1122, 3: 762, 2: 381 },
  },
  /**
   * ATSG application chart: 3 (D3) and 2 apply the overrun clutch, which
   * bypasses the forward sprag; 1 also applies the lo/rev clutch. In 2, 1st is
   * blocked electronically. The chart's "2nd above about 50 km/h in 1" is left
   * to the over-rev guard (about 60 km/h).
   */
  ranges: {
    '3': { lowest: 1, highest: 3, extra: { 1: ['overrun'], 2: ['overrun'], 3: ['overrun'] } },
    '2': { lowest: 2, highest: 2, extra: { 2: ['overrun'], 3: ['overrun'] } },
    '1': { lowest: 1, highest: 1, extra: { 1: ['overrun', 'loRev'], 2: ['overrun'], 3: ['overrun'] } },
  },
  /**
   * In D only 4th engine-brakes: in 1st–3rd the forward sprag overruns and the
   * lo/roller freewheels. The overrun clutch adds 2nd and 3rd; the lo/rev clutch
   * adds 1st. (Higher gears appear only briefly while a downshift waits.)
   */
  engineBraking: { D: [4], '3': [2, 3, 4], '2': [2, 3, 4], '1': [1, 2, 3, 4] },
  freewheelElement: { 1: 'loRoller', 2: 'forward', 3: 'forward' },
  lockup: { minGear: 3, onKmh: 55, onMaxThrottle: 0.35, offKmh: 45, offThrottle: 0.55, minSpeedRatio: 0.8 },
  converter: REPRESENTATIVE_CONVERTER,
  idleRpm: 650,
  revLimitRpm: 5200,
  // Representative of a 1990s GM 5.7 L V8.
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
  // Tuned so a steady 100 km/h comes out near the EPA highway figure (about 17 US mpg) and idle near 2 L/h.
  fuel: { efficiency: 0.33, lossTorque: [92, 0.006] },
}
