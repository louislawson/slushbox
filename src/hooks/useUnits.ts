import { useState } from 'react'
import { defaultUnits } from '../units'
import type { Units } from '../units'

/** Where the choice is remembered in this browser (not a secret: just a storage name). */
const STORAGE_NAME = 'slushbox.units'

function stored(): Units | null {
  try {
    const v = window.localStorage.getItem(STORAGE_NAME)
    return v === 'metric' || v === 'uk' || v === 'us' ? v : null
  } catch {
    return null // storage blocked (private window, settings): fall back to the default
  }
}

/**
 * The visitor's units: remembered in this browser, otherwise picked from its
 * language. A per-device convenience only; nothing depends on it being saved.
 */
export function useUnits(): [Units, (units: Units) => void] {
  const [units, setUnitsState] = useState<Units>(() => stored() ?? defaultUnits(navigator.language))
  const setUnits = (next: Units) => {
    setUnitsState(next)
    try {
      window.localStorage.setItem(STORAGE_NAME, next)
    } catch {
      // not remembered this time; the choice still applies until the page is closed
    }
  }
  return [units, setUnits]
}
