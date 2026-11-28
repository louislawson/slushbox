import type { PlanetarySpeeds } from '../three/PlanetarySet'

/** Real rpm is far too fast to watch: everything on screen turns at 1/50 speed (1/120 with reduced motion). */
const SLOW_MOTION = 1 / 50
const SLOW_MOTION_REDUCED = 1 / 120
const RPM_TO_RAD = (2 * Math.PI) / 60

/** Radians per second on screen for each rpm of the real part. */
export const visualRate = (reducedMotion: boolean) => RPM_TO_RAD * (reducedMotion ? SLOW_MOTION_REDUCED : SLOW_MOTION)

/** Screen speeds for one planetary set from its members' rpm (s and p are the sun and planet tooth counts). */
export function planetarySpeeds(sunRpm: number, ringRpm: number, carrierRpm: number, s: number, p: number, k: number): PlanetarySpeeds {
  return {
    sun: sunRpm * k,
    ring: ringRpm * k,
    carrier: carrierRpm * k,
    planetSpin: (-(sunRpm - carrierRpm) * s * k) / p,
  }
}
