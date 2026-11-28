import { planetCount, ringTeeth } from '../sim/sandbox'

/** Sizes of a planetary set drawn with its ring's pitch circle at `ringPitchRadius`. */
export function planetaryLayout(sun: number, planet: number, ringPitchRadius: number) {
  const ring = ringTeeth(sun, planet)
  const module = (2 * ringPitchRadius) / ring
  return {
    ring,
    module,
    planets: planetCount(sun, planet),
    centreDistance: (module * (sun + planet)) / 2,
    ringOuter: ringPitchRadius + 1.25 * module + 0.25 * (ringPitchRadius / 2),
  }
}
