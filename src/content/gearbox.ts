/** The gearbox scene's words live here, not in the components. */

/** Short on-screen names for the 4L60-E's clutches and brakes. */
export const elementLabels: Record<string, string> = {
  forward: 'Forward clutch',
  clutch34: '3-4 clutch',
  reverseInput: 'Reverse input clutch',
  band24: '2-4 band',
  loRoller: 'Lo/roller clutch',
  loRev: 'Lo/reverse clutch',
}

export const groupLabels = {
  converter: 'Torque converter',
  inputSet: 'Input set',
  reactionSet: 'Reaction set',
  lockup: 'Lock-up clutch',
}

export const appliedSuffix = 'applied'

export const representativeNote =
  'Engine, vehicle and converter numbers are representative, not manufacturer data. Gear ratios and clutch use are the real 4L60-E.'
