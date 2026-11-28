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
