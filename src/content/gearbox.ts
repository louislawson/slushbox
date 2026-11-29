/** The gearbox scene's words live here, not in the components. */

/** Short on-screen names for the 4L60-E's clutches and brakes. */
export const elementLabels: Record<string, string> = {
  forward: 'Forward clutch',
  overrun: 'Overrun clutch',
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

/** Short on-screen names for the ZF 6HP26's clutches and brakes. */
export const sixSpeedElementLabels: Record<string, string> = {
  A: 'Clutch A',
  B: 'Clutch B',
  E: 'Clutch E',
  C: 'Brake C',
  D: 'Brake D',
}

export const groupLabels = {
  converter: 'Torque converter',
  inputSet: 'Input set',
  reactionSet: 'Reaction set',
  lockup: 'Lock-up clutch',
  gearset: (n: number) => `Gearset ${n}`,
  allGearsets: 'Gearsets 1–4',
  frontSet: 'Front set',
  ravigneaux: 'Ravigneaux set',
}

export const appliedSuffix = 'applied'

/** The "representative numbers" note for each gearbox. */
export const representativeNotes = {
  fourSpeed:
    'Engine, vehicle, converter and fuel numbers are representative, not manufacturer data. Gear ratios, clutch use and shift points are the real 4L60-E.',
  eightSpeed:
    'Engine curve, vehicle, converter, shift-point and fuel numbers are representative, not manufacturer data. Gear ratios and clutch use are the real ZF 8HP70.',
  sixSpeed:
    'Engine curve, car, converter, shift-point and fuel numbers are representative, not manufacturer data. Gear ratios and clutch use are the real ZF 6HP26.',
}

/** One line per converter state, shown under the state name in the gear card. */
export const phaseLines: Record<string, string> = {
  Idle: 'The engine ticks over and the converter barely pushes.',
  Stall: 'Turbine held still: the most torque multiplication, and lots of heat.',
  'Pulling away': 'The stator is turning the oil round to multiply torque.',
  Coupling: 'The turbine has nearly caught up: now it’s a plain fluid coupling.',
  Locked: 'The lock-up clutch joins engine and gearbox: no slip, no wasted heat.',
}

/** The converter line with the throttle closed and the truck moving. */
export const coastingText = {
  name: 'Coasting',
  engineBraking: 'The wheels are turning the engine: engine braking.',
  freewheeling: 'A one-way clutch lets the wheels run free: no engine braking.',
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

/** "Break something": the converter faults you can try (docs/PLAN.md Phase 4). */
export const faultText = {
  label: 'Break something',
  options: {
    none: 'Nothing',
    statorFreewheel: 'Stator freewheels',
    lockupDead: 'Lock-up won’t apply',
  },
  /** Shown on the readout card while a fault is on. */
  broken: {
    statorFreewheel: 'Broken: stator freewheeling',
    lockupDead: 'Broken: lock-up won’t apply',
  },
  fix: 'Fix',
  /** Under the dropdown: what broke, what to try, what a mechanic would notice. */
  about: {
    statorFreewheel: [
      'The stator’s one-way clutch has worn out, so the stator spins freely both ways. It can’t turn the oil round any more, so nothing multiplies the torque: watch it spin all the time.',
      'Try a stall test: the revs stall about 450 lower on the 4-speed and 500 lower on the 8-speed. The 4-speed also pulls away as if it were in 2nd. The 8-speed hardly notices, because its short 1st gear and early lock-up barely lean on the converter.',
      'A mechanic spots this from a stall speed a few hundred rpm low with normal driving at cruise. The fix is a new converter.',
    ],
    lockupDead: [
      'The lock-up clutch won’t apply, as if its solenoid had failed. Setting Lock-up to On makes no difference.',
      'Try a steady cruise: the revs, oil heating and fuel never come down, because the converter keeps slipping.',
      'A mechanic would check the lock-up solenoid and its wiring before blaming the converter.',
    ],
  },
  /** Replaces the converter line while the stator freewheels (stall and pulling away). */
  freewheelPhaseLine: 'The stator is spinning free, so nothing multiplies the torque.',
}

export const controlText = {
  throttle: 'Throttle',
  brakeOn: 'Brake on',
  brakeOff: 'Brake off',
  selector: 'Gear lever',
  resetView: 'Reset view',
}
