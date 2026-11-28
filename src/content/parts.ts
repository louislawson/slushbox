/**
 * Click-to-explain text for the gearbox scene: a short plain-English
 * explanation, and an optional deeper one for the "How does this really
 * work?" expander. Facts follow docs/TRANSMISSION_DATA.md and the sources in
 * docs/PLAN.md; anything representative is said to be.
 */

export type PartId =
  | 'converter'
  | 'impeller'
  | 'turbine'
  | 'stator'
  | 'lockup'
  | 'forward'
  | 'clutch34'
  | 'reverseInput'
  | 'band24'
  | 'inputSet'
  | 'reactionSet'
  | 'loRoller'
  | 'loRev'
  | 'shafts'
  // ZF 8HP (8-speed scene)
  | 'eightSpeed'
  | 'gearsets8'
  | 'brakes8'
  | 'clutches8'
  | 'threeElements'

export interface PartEntry {
  title: string
  simple: string[]
  advanced?: string[]
}

export const parts: Record<PartId, PartEntry> = {
  converter: {
    title: 'Torque converter',
    simple: [
      'The doughnut between the engine and the gearbox. Instead of a clutch pedal, it passes the engine’s turn through oil, so the car can sit still in gear with the engine running.',
      'When you pull away it does something cleverer still: it multiplies the engine’s torque, like an extra low gear that fades away by itself.',
    ],
    advanced: [
      'Three finned wheels share the oil: the impeller (driven by the engine), the turbine (driving the gearbox) and the stator in between. The ink-blue arrows show the oil looping between them.',
      'Torque multiplication is highest at stall, typically 1.5 to 2.5 times; this model uses a representative 2.0. It falls to 1.0 at the coupling point, around 0.85 to 0.9 speed ratio, after which the converter is a plain fluid coupling.',
    ],
  },
  impeller: {
    title: 'Impeller (pump)',
    simple: [
      'The finned half bolted to the engine side of the converter. It always turns at engine speed and flings oil outwards, straight at the turbine.',
    ],
    advanced: [
      'How hard it is to turn depends on how much faster it spins than the turbine. This model uses the standard K-factor relation, pump torque = (engine rpm ÷ K)², with a representative K of 105 rpm per √N·m. That’s what sets the stall speed you see in a stall test.',
    ],
  },
  turbine: {
    title: 'Turbine',
    simple: [
      'The other finned half, splined to the gearbox input shaft. Oil thrown from the impeller hits its fins and turns it, so it’s what drives the gearbox.',
    ],
    advanced: [
      'Speed ratio is turbine rpm ÷ impeller rpm: 0 at a stall, creeping up towards 1 as the car picks up speed. You can watch it in the gear card’s expander.',
    ],
  },
  stator: {
    title: 'Stator',
    simple: [
      'A small finned wheel in the middle, on a one-way clutch. Oil coming back from the turbine would fight the impeller; the stator turns it round so it helps instead. That’s where the extra torque comes from.',
      'Once the turbine nearly catches up, the oil hits the back of the stator’s fins and the stator just freewheels along.',
    ],
    advanced: [
      'Watch it in the scene: it stands still while the converter is multiplying torque, and starts spinning at the coupling point.',
      'Mechanics know the two classic failures. A stator clutch that freewheels both ways gives no multiplication, so launches feel sluggish. One that’s seized hurts efficiency at speed.',
    ],
  },
  lockup: {
    title: 'Lock-up clutch',
    simple: [
      'A clutch inside the converter that clamps the turbine to the engine side, so the two turn as one. No slip means no wasted heat, which saves fuel at a steady cruise.',
      'Try it: cruise gently until it locks, then set Lock-up to Off and watch the rpm, the oil heating and the fuel go back up.',
    ],
    advanced: [
      'Real lock-up clutches are applied by oil pressure and controlled by the engine computer through a solenoid, with springs to soak up engine pulses. In this model it’s simply on or off: it locks in 3rd and 4th above about 55 km/h at light throttle, and lets go when you floor it or brake.',
    ],
  },
  forward: {
    title: 'Forward clutch (with forward sprag)',
    simple: [
      'Connects the input shaft to the input set’s sun gear for every forward gear from 1st to 3rd. Its job is “go forwards”.',
    ],
    advanced: [
      'It drives the sun through the forward sprag, a one-way clutch. In 4th the ATSG chart still shows the forward clutch applied, but the sun runs faster than the input shaft (about 2.3 times in this model), so the sprag freewheels and the input set carries no load.',
      'A separate overrun clutch can bypass the sprag for engine braking in the manual ranges (3, 2 and 1), which aren’t in this version.',
    ],
  },
  clutch34: {
    title: '3-4 clutch',
    simple: [
      'Connects the input shaft to the input set’s ring gear (which is joined to the reaction set’s carrier). Applied in 3rd and 4th.',
    ],
    advanced: [
      'In 3rd, with the forward clutch also driving the sun, two parts of the input set are driven together, so the whole gearset turns as one: 1.000 to 1. In 4th it drives the reaction carrier while the band holds the reaction sun: overdrive, 0.696 to 1.',
    ],
  },
  reverseInput: {
    title: 'Reverse input clutch',
    simple: ['Only used in reverse. It connects the input shaft to the reaction set’s sun gear.'],
    advanced: [
      'With the lo/reverse clutch holding the reaction carrier, driving the reaction sun makes the ring (and the output) turn backwards at 78 ÷ 34 = 2.294 to 1, the 4L60-E’s reverse ratio.',
    ],
  },
  band24: {
    title: '2-4 band',
    simple: [
      'A steel strap wrapped round the drum that carries the reaction set’s sun gear. Pull it tight and it holds that sun still. Applied in 2nd and 4th.',
    ],
    advanced: [
      'Going 1 → 2 only needs the band to apply: the lo/roller clutch simply starts freewheeling (in this model the reaction carrier then turns forwards at about 0.43 of input speed). The same goes for 3 → 4, where the forward sprag freewheels instead. One element applying, nothing having to let go at the same instant, makes for smooth, simple shifts.',
    ],
  },
  inputSet: {
    title: 'Input planetary set',
    simple: [
      'The front gearset: a sun gear (34 teeth), planets on a carrier, and a ring gear (70 teeth). In 1st gear it does all the work on its own.',
    ],
    advanced: [
      '1st gear: sun driven, ring held (by the lo/roller clutch), carrier as output, giving 1 + 70 ÷ 34 = 3.059 to 1. When it carries no load (4th, reverse) it fades back in the scene but keeps turning.',
      'Try the same gearset in the Sandbox to see how holding and driving different parts changes the ratio.',
    ],
  },
  reactionSet: {
    title: 'Reaction planetary set',
    simple: [
      'The rear gearset: a 34-tooth sun, planets on a carrier and a 78-tooth ring. It does the work in 2nd (with the input set), in overdrive 4th and in reverse.',
    ],
    advanced: [
      'Its carrier is joined to the input set’s ring, and its ring to the output. Joining two simple gearsets like this is what gives four forward gears and reverse from just two sets.',
    ],
  },
  loRoller: {
    title: 'Lo/roller clutch',
    simple: [
      'A one-way roller clutch. In 1st it stops the reaction carrier (and input ring) turning backwards, which gives the input set something to push against.',
    ],
    advanced: [
      'Because it only holds one way, it needs no control at all: when the band applies for 2nd, the carrier starts turning forwards and the rollers just freewheel.',
    ],
  },
  loRev: {
    title: 'Lo/reverse clutch',
    simple: ['A multi-plate clutch that holds the reaction carrier still in both directions. Applied in reverse and Park.'],
    advanced: ['It’s also applied in manual 1st for engine braking, which isn’t in this version.'],
  },
  shafts: {
    title: 'Input and output shafts',
    simple: [
      'The input shaft comes from the converter’s turbine; the output shaft goes back to the propshaft and the wheels. Everything in between decides how fast, and which way, the output turns.',
    ],
    advanced: [
      'The output shaft carries the input set’s carrier and the reaction set’s ring, so both gearsets can drive the wheels.',
    ],
  },
  // Draft wording for the 8-speed; written up properly in step 3e.
  eightSpeed: {
    title: 'The ZF 8-speed',
    simple: ['Eight forward gears from four simple gearsets and five clutches and brakes.'],
  },
  gearsets8: {
    title: 'The four gearsets',
    simple: ['Four simple planetary gearsets, linked to each other by shafts. Gearset 4 makes 1st gear on its own.'],
  },
  brakes8: {
    title: 'Brakes A and B',
    simple: ['Brakes hold part of a gearset still against the case.'],
  },
  clutches8: {
    title: 'Clutches C, D and E',
    simple: ['Clutches join two shafts so they turn together.'],
  },
  threeElements: {
    title: 'Three in every gear',
    simple: ['In every gear exactly three of the five clutches and brakes are applied.'],
  },
}

/** The parts each gearbox's panel lists (and so can explain from the keyboard). */
export const fourSpeedParts: PartId[] = [
  'converter',
  'impeller',
  'turbine',
  'stator',
  'lockup',
  'forward',
  'clutch34',
  'reverseInput',
  'band24',
  'inputSet',
  'reactionSet',
  'loRoller',
  'loRev',
  'shafts',
]
export const eightSpeedParts: PartId[] = [
  'eightSpeed',
  'converter',
  'impeller',
  'turbine',
  'stator',
  'lockup',
  'gearsets8',
  'brakes8',
  'clutches8',
  'threeElements',
  'shafts',
]

export const thingsToTry: string[] = [
  'Keep the brake on and floor the throttle. That’s a stall test: watch the oil churn and the heat climb.',
  'Brake off and a gentle throttle (about 25%). Watch the clutches and band swap over at each shift.',
  'Hold a steady cruise until the lock-up clutch clicks in. The rpm drops and the oil stops heating.',
  'Now set Lock-up to Off at cruise. The engine runs faster, the heat comes back and the fuel figure climbs.',
  'Hold a steady 100 km/h and read the fuel: about 17 US mpg, close to the real truck. Then try 60 and 120 km/h.',
  'Floor it from a standstill. It holds each gear longer and never takes 4th at full throttle, just like the real 4L60-E.',
  'Stop, then pick R. The reverse input and lo/reverse clutches take over, and the reaction set does the work.',
  'Click any part to find out what it does.',
]

export const panelText = {
  open: 'Things to try',
  close: 'Close',
  back: 'Back to things to try',
  tipsTitle: 'Things to try',
  partsTitle: 'Parts',
  advanced: 'How does this really work?',
}
