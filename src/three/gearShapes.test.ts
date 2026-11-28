import { describe, expect, it } from 'vitest'
import { planetCount, ringTeeth } from '../sim/sandbox'
import { meshAngles } from './gearShapes'

/** Fraction of a tooth pitch, wrapped into [0, 1). */
const frac = (x: number) => ((x % 1) + 1) % 1
const near = (a: number, b: number) => Math.min(Math.abs(frac(a) - frac(b)), 1 - Math.abs(frac(a) - frac(b)))

describe('meshAngles', () => {
  for (const [sun, planet] of [
    [34, 18],
    [34, 22],
    [30, 15],
    [20, 13],
  ]) {
    it(`every planet meshes with sun and ring (sun ${sun}, planet ${planet})`, () => {
      const ring = ringTeeth(sun, planet)
      const n = planetCount(sun, planet)
      const evenlySpaced = (sun + ring) % n === 0
      const { planetAngles, ringAngle } = meshAngles(sun, planet, ring, n)
      planetAngles.forEach((local, i) => {
        const phi = (i * 2 * Math.PI) / n // carrier at angle 0
        const sunPhase = (phi * sun) / (2 * Math.PI) // sun at angle 0
        const planetPhaseIn = ((phi + Math.PI - local) * planet) / (2 * Math.PI) // facing the sun
        const planetPhaseOut = ((phi - local) * planet) / (2 * Math.PI) // facing the ring
        const ringPhase = ((phi - ringAngle) * ring) / (2 * Math.PI)
        expect(near(sunPhase + planetPhaseIn, 0.5), `planet ${i} with sun`).toBeLessThan(1e-6)
        if (evenlySpaced) expect(near(planetPhaseOut - ringPhase, 0.5), `planet ${i} with ring`).toBeLessThan(1e-6)
      })
    })
  }
})
