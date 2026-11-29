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

/** Short on-screen names for the ZF 8HP's brakes and clutches. */
export const eightSpeedElementLabels: Record<string, string> = {
  A: 'Brake A',
  B: 'Brake B',
  C: 'Clutch C',
  D: 'Clutch D',
  E: 'Clutch E',
}

export const groupLabels = {
  converter: 'Torque converter',
  inputSet: 'Input set',
  reactionSet: 'Reaction set',
  lockup: 'Lock-up clutch',
  gearset: (n: number) => `Gearset ${n}`,
  allGearsets: 'Gearsets 1–4',
}

export const appliedSuffix = 'applied'

/** The "representative numbers" note for each gearbox. */
export const representativeNotes = {
  fourSpeed:
    'Engine, vehicle, converter and fuel numbers are representative, not manufacturer data. Gear ratios, clutch use and shift points are the real 4L60-E.',
  eightSpeed:
    'Engine curve, vehicle, converter, shift-point and fuel numbers are representative, not manufacturer data. Gear ratios and clutch use are the real ZF 8HP70.',
}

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
  fuel: 'Fuel',
  /** Fuel per distance while moving, per hour when standing still. */
  fuelValue: (l100km: number | null, mpgUs: number | null, lph: number) =>
    l100km !== null && mpgUs !== null ? `${l100km.toFixed(1)} L/100 km (${mpgUs.toFixed(0)} US mpg)` : `${lph.toFixed(1)} L/h`,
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
    engine: 'Engine power',
    fuelRate: 'Fuel burn',
  },
  fuelNote: (epaMpg: number) =>
    `Fuel: the engine burns fuel for the power it sends to the gearbox, plus its own friction and pumping losses, which grow with rpm. The same power at lower revs wastes less, which is why lock-up and taller gears save fuel. Tuned so a steady 100 km/h is close to the real truck’s official highway figure of about ${epaMpg} US mpg.`,
}

export const controlText = {
  throttle: 'Throttle',
  brakeOn: 'Brake on',
  brakeOff: 'Brake off',
  selector: 'Gear lever',
  resetView: 'Reset view',
}
