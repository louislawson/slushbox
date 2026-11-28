import { Path, Shape } from 'three'

/**
 * Simplified gear outlines for the 3D model: trapezoid teeth with exact tooth
 * counts (docs/PLAN.md: real involute profiles aren't needed for a toy).
 *
 * Sizes use the gear "module" m: pitch radius = m × teeth / 2. Teeth reach
 * m beyond the pitch circle and their roots sit 1.25 m inside it, which is the
 * usual proportion. Tooth k is centred at angle k × 2π / teeth.
 */

const ROOT_WIDTH = 0.55 // share of one tooth pitch taken by the tooth at its root
const TIP_WIDTH = 0.3 // ...and at its tip

/** Points of a toothed outline. `inward` teeth point at the centre (ring gears). */
function toothedOutline(teeth: number, module: number, inward: boolean): Array<[number, number]> {
  const pitch = (module * teeth) / 2
  const rootR = inward ? pitch + 1.25 * module : pitch - 1.25 * module
  const tipR = inward ? pitch - module : pitch + module
  const step = (2 * Math.PI) / teeth
  const pts: Array<[number, number]> = []
  const at = (angle: number, r: number): [number, number] => [r * Math.cos(angle), r * Math.sin(angle)]
  for (let k = 0; k < teeth; k++) {
    const c = k * step
    pts.push(at(c - (ROOT_WIDTH * step) / 2, rootR))
    pts.push(at(c - (TIP_WIDTH * step) / 2, tipR))
    pts.push(at(c + (TIP_WIDTH * step) / 2, tipR))
    pts.push(at(c + (ROOT_WIDTH * step) / 2, rootR))
  }
  return pts
}

/** An external gear (sun or planet) with a round hole for its axle. */
export function externalGearShape(teeth: number, module: number, holeRadius: number): Shape {
  const shape = new Shape()
  toothedOutline(teeth, module, false).forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
  shape.closePath()
  const hole = new Path()
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  return shape
}

/** A ring gear: a round rim with teeth pointing inwards. */
export function ringGearShape(teeth: number, module: number, rimWidth: number): Shape {
  const outerR = (module * teeth) / 2 + 1.25 * module + rimWidth
  const shape = new Shape()
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false)
  const inner = new Path()
  toothedOutline(teeth, module, true).forEach(([x, y], i) => (i === 0 ? inner.moveTo(x, y) : inner.lineTo(x, y)))
  inner.closePath()
  shape.holes.push(inner)
  return shape
}

/**
 * Starting angles that make the teeth mesh. Gears in mesh keep their tooth
 * phases locked together as they roll, so meshing once at the start keeps
 * them meshed for good, as long as every part turns at its exact speed.
 *
 * Phase = how far through a tooth pitch a gear is at a given direction
 * (0 = tooth centre). Sun and planet mesh when their phases at the contact
 * point add to ½; planet and ring when they differ by ½.
 */
export function meshAngles(sun: number, planet: number, ring: number, planets: number, carrierAngle = 0, sunAngle = 0) {
  const planetAngles: number[] = []
  for (let i = 0; i < planets; i++) {
    const phi = carrierAngle + (i * 2 * Math.PI) / planets // direction from sun centre to this planet
    const world = phi + Math.PI - Math.PI / planet + ((phi - sunAngle) * sun) / planet
    planetAngles.push(world - carrierAngle) // relative to the carrier the planet rides on
  }
  const phi0 = carrierAngle
  const planet0World = planetAngles[0] + carrierAngle
  const ringAngle = phi0 - (((phi0 - planet0World) * planet) / (2 * Math.PI) - 0.5) * ((2 * Math.PI) / ring)
  return { planetAngles, ringAngle }
}
