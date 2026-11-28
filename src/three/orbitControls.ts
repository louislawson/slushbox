import type { OrbitControls } from '@react-three/drei'
import type { ComponentRef } from 'react'

/** The drei orbit controls instance, for "Reset view" and camera fitting. */
export type OrbitControlsHandle = ComponentRef<typeof OrbitControls>
