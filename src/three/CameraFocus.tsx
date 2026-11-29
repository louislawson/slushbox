import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import type { OrbitControlsHandle } from './orbitControls'

/** How close a focused part comes, as a share of the normal viewing distance. */
const FOCUS_ZOOM = 0.6
/** Seconds the glide takes. */
const GLIDE_SECONDS = 0.5

interface Glide {
  fromTarget: Vector3
  toTarget: Vector3
  fromPosition: Vector3
  toPosition: Vector3
  t: number
}

/**
 * Glides the orbit camera to `focus` (a point on the model), or back to the
 * saved normal view when `focus` is null or `resetKey` changes. It keeps the
 * current viewing angle and always ends at the same zoom, so clicking from
 * part to part doesn't keep moving closer. With `instant` (reduced motion) it
 * jumps.
 */
export function CameraFocus(props: {
  controlsRef: RefObject<OrbitControlsHandle | null>
  focus: [number, number, number] | null
  resetKey: number
  instant: boolean
}) {
  const { controlsRef, focus, resetKey, instant } = props
  const camera = useThree((s) => s.camera)
  const glide = useRef<Glide | null>(null)
  const focused = useRef(false)
  const lastReset = useRef(resetKey)
  const fx = focus?.[0]
  const fy = focus?.[1]
  const fz = focus?.[2]

  useEffect(() => {
    const c = controlsRef.current
    if (!c) return
    const reset = resetKey !== lastReset.current
    lastReset.current = resetKey
    const normalDistance = c.position0.distanceTo(c.target0)
    if (fx !== undefined && fy !== undefined && fz !== undefined && !reset) {
      const toTarget = new Vector3(fx, fy, fz)
      const direction = camera.position.clone().sub(c.target).normalize()
      const toPosition = toTarget.clone().add(direction.multiplyScalar(normalDistance * FOCUS_ZOOM))
      glide.current = { fromTarget: c.target.clone(), toTarget, fromPosition: camera.position.clone(), toPosition, t: 0 }
      focused.current = true
    } else if (focused.current || reset) {
      // Back to the normal view (only if we'd moved away from it, or Reset view was pressed).
      glide.current = {
        fromTarget: c.target.clone(),
        toTarget: c.target0.clone(),
        fromPosition: camera.position.clone(),
        toPosition: c.position0.clone(),
        t: 0,
      }
      focused.current = false
    }
  }, [controlsRef, camera, fx, fy, fz, resetKey])

  useFrame((_, delta) => {
    const g = glide.current
    const c = controlsRef.current
    if (!g || !c) return
    g.t = instant ? 1 : Math.min(1, g.t + Math.min(delta, 0.1) / GLIDE_SECONDS)
    const e = g.t < 0.5 ? 2 * g.t * g.t : 1 - (-2 * g.t + 2) ** 2 / 2 // ease in and out
    c.target.lerpVectors(g.fromTarget, g.toTarget, e)
    camera.position.lerpVectors(g.fromPosition, g.toPosition, e)
    c.update()
    if (g.t >= 1) glide.current = null
  })
  return null
}
