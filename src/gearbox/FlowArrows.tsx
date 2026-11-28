import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { ConeGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Quaternion, Vector3 } from 'three'
import { colors } from '../theme'

const AROUND = 8 // arrow rings around the shaft
const ALONG = 5 // arrows round each ring of the doughnut's cross-section
const COUNT = AROUND * ALONG
const MAX_RATE = 6 // rad/s cap, so a stalled converter stays readable

/**
 * Oil inside the torque converter, shown as small arrows on two motions at once:
 * - vortex flow: round the doughnut's cross-section, impeller → turbine →
 *   stator → impeller. Strong when the turbine is slower than the impeller
 *   (pulling away, stall); fades to nothing as they match.
 * - rotary flow: round the shaft with the whole converter. Dominant at
 *   coupling and when locked up.
 * The doughnut sits on the x axis: R = centre of its cross-section, rho =
 * radius of the circle the arrows travel on inside it.
 */
export function FlowArrows(props: { R: number; rho: number; vortexRate: number; rotaryRate: number }) {
  const { R, rho } = props
  const vortex = Math.min(props.vortexRate, MAX_RATE)
  const rotary = Math.min(props.rotaryRate, MAX_RATE)
  const ref = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => new ConeGeometry(0.09, 0.28, 12), [])
  const material = useMemo(() => new MeshStandardMaterial({ color: colors.fluid, roughness: 0.6 }), [])

  // Each arrow's place: θ round the cross-section, φ round the shaft.
  const angles = useRef(
    Array.from({ length: COUNT }, (_, i) => ({
      theta: ((i % ALONG) / ALONG) * Math.PI * 2 + (Math.floor(i / ALONG) % 2) * (Math.PI / ALONG),
      phi: (Math.floor(i / ALONG) / AROUND) * Math.PI * 2,
    })),
  )
  const dummy = useMemo(() => new Object3D(), [])
  const up = useMemo(() => new Vector3(0, 1, 0), [])
  const tangent = useMemo(() => new Vector3(), [])
  const q = useMemo(() => new Quaternion(), [])

  useFrame((_, delta) => {
    const mesh = ref.current
    if (!mesh) return
    const dt = Math.min(delta, 0.1)
    angles.current.forEach((a, i) => {
      a.theta += vortex * dt
      a.phi += rotary * dt
      const radial = R + rho * Math.cos(a.theta)
      const axial = rho * Math.sin(a.theta)
      const [cp, sp] = [Math.cos(a.phi), Math.sin(a.phi)]
      dummy.position.set(axial, radial * cp, radial * sp)
      // Direction of travel: both motions combined (vortex alone when the oil is still, so arrows keep their shape).
      const tv = vortex > 0.01 || rotary > 0.01 ? vortex : 1
      tangent.set(
        rho * Math.cos(a.theta) * tv,
        -rho * Math.sin(a.theta) * tv * cp - radial * sp * rotary,
        -rho * Math.sin(a.theta) * tv * sp + radial * cp * rotary,
      )
      q.setFromUnitVectors(up, tangent.normalize())
      dummy.quaternion.copy(q)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh ref={ref} args={[geometry, material, COUNT]} castShadow />
}
