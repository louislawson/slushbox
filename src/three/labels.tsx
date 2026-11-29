import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { LabelRegistry, LabelSpec } from './labelTypes'

/**
 * Labels for 3D parts, drawn as ordinary page elements over the canvas.
 * <LabelProjector> (inside the Canvas) works out where each 3D point lands
 * on screen every frame and moves the matching element there; <LabelLayer>
 * (outside the Canvas, over it) renders the elements.
 */

const v = new Vector3()

/** A new label starts hidden; the projector shows it once it has a position, so nothing flashes in the corner. */
const HIDDEN_UNTIL_PLACED = { visibility: 'hidden' } as const

/** Inside the Canvas: moves each label to its 3D point's spot on screen. */
export function LabelProjector(props: { labels: LabelSpec[]; registry: LabelRegistry; insetRight?: number }) {
  const { labels, registry, insetRight = 0 } = props
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useFrame(() => {
    for (const label of labels) {
      const el = registry.current.get(label.id)
      if (!el) continue
      v.set(...label.position).project(camera)
      const visible = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2
      el.style.visibility = visible ? 'visible' : 'hidden'
      // Keep the whole label on screen: a label near the edge slides in rather than being cut off.
      const halfW = el.offsetWidth / 2 + 6
      const halfH = el.offsetHeight / 2 + 6
      const x = Math.min(Math.max(((v.x + 1) / 2) * size.width, halfW), size.width - insetRight - halfW)
      const y = Math.min(Math.max(((1 - v.y) / 2) * size.height, halfH), size.height - halfH)
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    }
  })
  return null
}

/** Outside the Canvas, layered over it: the label elements themselves. */
export function LabelLayer(props: {
  labels: LabelSpec[]
  registry: LabelRegistry
  className: string
  labelClass: string
  strongClass: string
  selectedClass?: string
}) {
  const { labels, registry } = props
  return (
    <div className={props.className} aria-hidden="true">
      {labels.map((label) => (
        <div
          key={label.id}
          className={label.selected && props.selectedClass ? props.selectedClass : label.strong ? props.strongClass : props.labelClass}
          style={HIDDEN_UNTIL_PLACED}
          ref={(el) => {
            if (el) registry.current.set(label.id, el)
            else registry.current.delete(label.id)
          }}
        >
          {label.text}
        </div>
      ))}
    </div>
  )
}
