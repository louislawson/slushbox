import { useEffect, useMemo } from 'react'
import { ExtrudeGeometry } from 'three'
import type { Shape } from 'three'

export const GEAR_DEPTH = 0.45 // gear thickness in scene units

/** Extrude a flat gear outline into a solid with softly rounded edges. */
export function useExtruded(shape: Shape, depth = GEAR_DEPTH) {
  const geometry = useMemo(() => {
    const g = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.02,
      bevelOffset: -0.02,
      bevelSegments: 2,
      curveSegments: 32,
    })
    g.translate(0, 0, -depth / 2) // centre the thickness on z = 0
    return g
  }, [shape, depth])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}
