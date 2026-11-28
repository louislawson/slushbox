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
}) {
  const { controlsRef, radius } = props
  const [dx, dy, dz] = props.direction
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)
  useEffect(() => {
    if (!Number.isFinite(aspect) || aspect <= 0) return // canvas not measured yet
    const halfFov = MathUtils.degToRad(camera.fov / 2)
    const distance = radius / (Math.tan(halfFov) * Math.min(1, aspect))
    camera.position.copy(new Vector3(dx, dy, dz).normalize().multiplyScalar(distance))
    camera.lookAt(0, 0, 0)
    const controls = controlsRef.current
    if (controls) {
      controls.target.set(0, 0, 0)
      controls.minDistance = distance * 0.45
      controls.maxDistance = distance * 1.6
      controls.update()
      controls.saveState()
    }
  }, [camera, aspect, controlsRef, radius, dx, dy, dz])
  return null
}
