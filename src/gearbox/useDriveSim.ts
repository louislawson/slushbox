import { useEffect, useRef, useState } from 'react'
import { initialState, readout, simulate } from '../sim/drivetrain'
import type { DriveInputs, DriveReadout, DriveState } from '../sim/drivetrain'

/**
 * Runs the drivetrain simulation every animation frame and hands React a
 * fresh snapshot about 15 times a second (enough for readouts and speeds;
 * the 3D parts integrate their own angles every frame).
 */
export function useDriveSim(inputs: DriveInputs) {
  const inputsRef = useRef(inputs)
  useEffect(() => {
    inputsRef.current = inputs
  }, [inputs])
  const stateRef = useRef<DriveState | null>(null)
  const [snapshot, setSnapshot] = useState(() => {
    const state = initialState()
    return { state, readout: readout(state, inputs) }
  })

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let sinceSnapshot = 0
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05) // cap big gaps (e.g. a background tab)
      last = now
      stateRef.current = simulate(stateRef.current ?? initialState(), inputsRef.current, dt)
      sinceSnapshot += dt
      if (sinceSnapshot >= 1 / 15) {
        sinceSnapshot = 0
        const state = stateRef.current
        setSnapshot({ state, readout: readout(state, inputsRef.current) })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return snapshot satisfies { state: DriveState; readout: DriveReadout }
}
