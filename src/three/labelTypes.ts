import { useRef } from 'react'
import type { RefObject } from 'react'

export interface LabelSpec {
  id: string
  text: string
  position: [number, number, number]
  /** Strong style, e.g. an applied clutch. */
  strong?: boolean
  /** Marks the part currently being explained. */
  selected?: boolean
}

export type LabelRegistry = RefObject<Map<string, HTMLElement>>

export function useLabelRegistry(): LabelRegistry {
  return useRef(new Map<string, HTMLElement>())
}
