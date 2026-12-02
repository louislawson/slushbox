import { useCallback, useEffect, useRef, useState } from 'react'
import { stepAssist } from '../sim/assist'
import type { Assist } from '../sim/assist'
import { initialState, readout, simulate } from '../sim/drivetrain'
import { nextHandoverLeft, timeScaleFor } from '../sim/handover'
import type { DriveInputs, DriveReadout, DriveState } from '../sim/drivetrain'
import type { Truck } from '../sim/truck'

/**
 * Runs the drivetrain simulation every animation frame and hands React a
 * fresh snapshot about 15 times a second (enough for readouts and speeds;
 * the 3D parts integrate their own angles every frame). The truck is fixed
 * for the life of the component (switching trucks remounts the screen).
 *
 * A running helper (Hold or Lift off) works the throttle every frame in place of
 * `inputs.throttle`; the snapshot's `throttle` is the one actually in use.
 * With `slowMotion` on, truck time slows while each gear change plays out
 * (the snapshot's `timeScale`, which the 3D parts follow).
 */
export function useDriveSim(inputs: DriveInputs, truck: Truck, slowMotion = false) {
  const truckRef = useRef(truck)
  const inputsRef = useRef(inputs)
  useEffect(() => {
    inputsRef.current = inputs
  }, [inputs])
  const stateRef = useRef<DriveState | null>(null)
  const assistRef = useRef<Assist | null>(null)
  const throttleRef = useRef(inputs.throttle)
  const slowRef = useRef(slowMotion)
  useEffect(() => {
    slowRef.current = slowMotion
  }, [slowMotion])
  /** Truck time left in the current gear change's handover. */
  const handoverLeftRef = useRef(0)
  const [snapshot, setSnapshot] = useState(() => {
    const state = initialState(truck)
    return { state, readout: readout(state, inputs, truck), throttle: inputs.throttle, assist: null as Assist | null, timeScale: 1 }
  })

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let sinceSnapshot = 0
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05) // cap big gaps (e.g. a background tab)
      last = now
      const t = truckRef.current
      const before = stateRef.current ?? initialState(t)
      // Truck time: slowed while a gear change plays out in slow motion.
      const timeScale = timeScaleFor(handoverLeftRef.current, slowRef.current)
      const simDt = dt * timeScale
      let inp = inputsRef.current
      if (assistRef.current) {
        const step = stepAssist(assistRef.current, before.speed * 3.6, simDt)
        assistRef.current = step.assist
        inp = { ...inp, throttle: step.throttle }
      }
      throttleRef.current = inp.throttle
      stateRef.current = simulate(before, inp, simDt, t)
      handoverLeftRef.current = nextHandoverLeft(before, stateRef.current, handoverLeftRef.current, simDt)
      sinceSnapshot += dt
      if (sinceSnapshot >= 1 / 15) {
        sinceSnapshot = 0
        const state = stateRef.current
        setSnapshot({ state, readout: readout(state, inp, t), throttle: inp.throttle, assist: assistRef.current, timeScale })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  /** Start a helper (or none), optionally putting the truck back at rest first. `make` gets the throttle in use now. */
  const startAssist = useCallback((make: ((throttle: number) => Assist) | null, fromRest: boolean) => {
    if (fromRest) stateRef.current = initialState(truckRef.current)
    assistRef.current = make ? make(throttleRef.current) : null
  }, [])
  /** Stop the running helper; returns the throttle it was using, or null if none was running. */
  const stopAssist = useCallback((): number | null => {
    if (!assistRef.current) return null
    assistRef.current = null
    return throttleRef.current
  }, [])

  return { ...(snapshot satisfies { state: DriveState; readout: DriveReadout }), startAssist, stopAssist }
}
