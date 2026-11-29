import { REPRESENTATIVE_CONVERTER } from '../converter'
import { th350 } from '../transmissions/th350'
import type { Truck } from '../truck'

/**
 * 1973 Chevrolet C10 with the 350 cu in (5.7 L) four-barrel V8 and the
 * Turbo-Hydramatic 350 (docs/PLAN.md Phase 9, docs/TRANSMISSION_DATA.md
 * section 3). Ratios and applied elements are exact; the engine's rated output
 * is published; the rest is representative. There's no lock-up clutch: GM
 * added one to the TH350 only around 1980 (the TH350-C), so the converter
 * always slips a little.
 */
export const c10: Truck = {
  id: 'c10-1973',
  name: '1973 Chevrolet C10',
  transmission: th350,
  parkElements: [], // TransGo chart: nothing applied in Park, just the pawl
  /**
   * No shift chart to hand, so these are hand-picked like the 8HP's: shift up
   * when the gearbox input reaches 1,500 / 2,200 / 3,400 / 4,200 rpm at
   * 10 / 30 / 60 / 100 % throttle (output rpm = that ÷ the gear's ratio), and
   * shift down at light throttle when it falls to 750 rpm.
   */
  shiftChart: {
    tps: [10, 30, 60, 100],
    up: {
      1: [596, 875, 1352, 1670],
      2: [990, 1452, 2244, 2772],
    },
    down: { 2: 495, 3: 750 },
  },
  /**
   * TransGo chart: in 2 it starts in 1st on the low roller and shifts to 2nd
   * with the overrun band added; 1 (Manual Low) applies the low and reverse
   * clutch. The band in 2nd while 1 waits to step down is left as it was in 2.
   */
  ranges: {
    '2': { lowest: 1, highest: 2, extra: { 2: ['overrunBand'] } },
    '1': { lowest: 1, highest: 1, extra: { 1: ['lowRev'], 2: ['overrunBand'] } },
  },
  /**
   * In D only 3rd engine-brakes: 1st freewheels on the low roller and 2nd on
   * the intermediate sprag. The band adds 2nd; the low and reverse clutch adds 1st.
   */
  engineBraking: { D: [3], '2': [2, 3], '1': [1, 2, 3] },
  freewheelElement: { 1: 'lowRoller', 2: 'intermediate' },
  converter: REPRESENTATIVE_CONVERTER,
  idleRpm: 600,
  revLimitRpm: 4600, // no rev limiter in 1973; this is about where the engine runs out of breath
  // Shaped round the published SAE net figures (LS9): 255 lb·ft (346 N·m) at 2,400 rpm, 155 hp (116 kW) at 4,000 rpm.
  torqueCurve: [
    [0, 230],
    [1000, 300],
    [1600, 330],
    [2400, 346],
    [3200, 325],
    [4000, 276],
    [4400, 245],
    [4800, 210],
  ],
  engineInertia: 0.25,
  turbineInertia: 0.06,
  massKg: 1800, // a long-bed C10 with the V8, about 3,800 lb, plus a driver
  wheelRadiusM: 0.35, // G78-15
  axleRatio: 3.07, // a common highway ratio for these trucks
  driveEfficiency: 0.92,
  rollingResistance: 0.013,
  dragAreaM2: 1.0,
  maxBrakeG: 0.7, // front discs, rear drums
  tractionG: 0.5,
  // No official 1973 figure exists: tuned so a steady 100 km/h comes out near a representative 12–13 US mpg.
  fuel: { efficiency: 0.3, lossTorque: [95, 0.007] },
}
