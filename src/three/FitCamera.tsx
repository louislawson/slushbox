import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import type { RefObject } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { OrbitControlsHandle } from './orbitControls'

/**
 * Put the camera far enough back, along `direction`, that a sphere of
 * `radius` around the origin fits the view whatever shape the window is.
 * That spot becomes the orbit controls' "Reset view" position.
 */
export function FitCamera(props: {
  controlsRef: RefObject<OrbitControlsHandle | null>
  radius: number
  direction: [number, number, number]
  /** Point the camera looks at (default: the origin). Aim left of centre to push the model right. */
  target?: [number, number, number]
  /** Alternative view for narrow canvases (phones), used when width ÷ height is below 1.25. */
  narrow?: { direction: [number, number, number]; target?: [number, number, number]; radius?: number }
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)
  const useNarrow = props.narrow !== undefined && aspect < 1.25
  const { controlsRef } = props
  const radius = useNarrow ? (props.narrow!.radius ?? props.radius) : props.radius
  const [dx, dy, dz] = useNarrow ? props.narrow!.direction : props.direction
  const [tx, ty, tz] = (useNarrow ? props.narrow!.target : props.target) ?? [0, 0, 0]
  useEffect(() => {
    if (!Number.isFinite(aspect) || aspect <= 0) return // canvas not measured yet
    const halfFov = MathUtils.degToRad(camera.fov / 2)
    const distance = radius / (Math.tan(halfFov) * Math.min(1, aspect))
    camera.position.copy(new Vector3(dx, dy, dz).normalize().multiplyScalar(distance).add(new Vector3(tx, ty, tz)))
    camera.lookAt(tx, ty, tz)
    const controls = controlsRef.current
    if (controls) {
      controls.target.set(tx, ty, tz)
      controls.minDistance = distance * 0.45
      controls.maxDistance = distance * 1.6
      controls.update()
      controls.saveState()
    }
  }, [camera, aspect, controlsRef, radius, dx, dy, dz, tx, ty, tz])
  return null
}
