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

/** One line per converter state, shown under the state name in the gear card. */
export const phaseLines: Record<string, string> = {
  Idle: 'The engine ticks over and the converter barely pushes.',
  Stall: 'Turbine held still: the most torque multiplication, and lots of heat.',
  'Pulling away': 'The stator is turning the oil round to multiply torque.',
  Coupling: 'The turbine has nearly caught up: now it’s a plain fluid coupling.',
  Locked: 'The lock-up clutch joins engine and gearbox: no slip, no wasted heat.',
}

export const cardText = {
  converter: 'Converter',
  heat: 'Oil heating',
  lockup: 'Lock-up clutch',
  lockupModes: { auto: 'Auto', on: 'On', off: 'Off' },
  waitingFor: (sel: string) => `Slow down to engage ${sel}`,
  advancedSummary: 'How does this really work?',
  advanced: {
    speedRatio: 'Speed ratio (turbine ÷ engine)',
    torqueRatio: 'Torque ratio (multiplication)',
    efficiency: 'Converter efficiency',
    turbine: 'Gearbox input (turbine)',
    output: 'Gearbox output',
  },
}

export const controlText = {
  throttle: 'Throttle',
  brakeOn: 'Brake on',
  brakeOff: 'Brake off',
  selector: 'Gear lever',
  resetView: 'Reset view',
}
