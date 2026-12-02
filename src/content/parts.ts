/**
 * Click-to-explain text for the gearbox scene: a short plain-English
 * explanation, and an optional deeper one for the "How does this really
 * work?" expander. Facts follow docs/TRANSMISSION_DATA.md and the sources in
 * docs/PLAN.md; anything representative is said to be.
 */

import type { DriveInputs } from '../sim/drivetrain'

/**
 * A "Try it" button on a tip (docs/PLAN.md Phase 10). Every press sets every
 * control: D, brake off, throttle 0, Lock-up Auto and nothing broken, changed by `set`.
 */
export interface TryIt {
  /** Says what it does, e.g. "Hold 100 km/h". Metric for everyone, like the tips. */
  label: string
  set?: Partial<Pick<DriveInputs, 'selector' | 'brake' | 'throttle' | 'lockup' | 'fault'>>
  /** Put the truck back at rest first. */
  fromRest?: boolean
  /** Hold this speed in km/h, working the throttle like a cruise control. */
  hold?: number
  /** From rest, accelerate to this speed in km/h, then close the throttle and coast. */
  liftOff?: number
  /** Turn on Slow-motion shifts (a viewing setting the other buttons leave alone). */
  slowMotion?: boolean
}

/** A tip: plain text, or text with buttons that set it up. */
export type ThingToTry = string | { text: string; tryIt: TryIt[] }

export type PartId =
  | 'converter'
  | 'impeller'
  | 'turbine'
  | 'stator'
  | 'lockup'
  | 'forward'
  | 'overrun'
  | 'clutch34'
  | 'reverseInput'
  | 'band24'
  | 'inputSet'
  | 'reactionSet'
  | 'loRoller'
  | 'loRev'
  | 'shafts'
  | 'changingGear'
  // ZF 8HP (8-speed scene)
  | 'eightSpeed'
  | 'gearsets8'
  | 'brakes8'
  | 'clutches8'
  | 'threeElements'
  // ZF 6HP26 (6-speed scene)
  | 'sixSpeed'
  | 'frontSet6'
  | 'ravigneaux'
  | 'clutches6'
  | 'brakes6'
  // GM TH350 (3-speed scene)
  | 'threeSpeed'
  | 'simpson'
  | 'clutches3'
  | 'intermediate3'
  | 'lowRev3'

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
      'Real lock-up clutches are applied by oil pressure and controlled by the engine computer through a solenoid, with springs to soak up engine pulses. In this model it’s simply on or off. The 4-speed locks in 3rd and 4th above about 55 km/h at light throttle; the 8-speed locks from 2nd gear at about 20 km/h, because ZF designed it to lock up very early; the 6-speed from 2nd at about 30 km/h. Both let go when you floor it or brake.',
    ],
  },
  forward: {
    title: 'Forward clutch (with forward sprag)',
    simple: [
      'Connects the input shaft to the input set’s sun gear for every forward gear from 1st to 3rd. Its job is “go forwards”.',
    ],
    advanced: [
      'It drives the sun through the forward sprag, a one-way clutch. In 4th the ATSG chart still shows the forward clutch applied, but the sun runs faster than the input shaft (about 2.3 times in this model), so the sprag freewheels and the input set carries no load.',
      'Lift off in D and the sprag freewheels, so in 2nd and 3rd the wheels run free with no engine braking. In 3, 2 and 1 the overrun clutch bypasses it.',
    ],
  },
  overrun: {
    title: 'Overrun clutch',
    simple: [
      'A clutch beside the forward clutch that joins the input shaft to the input sun directly, bypassing the one-way forward sprag. With it applied, the wheels can turn the engine when you lift off: engine braking.',
      'It’s applied when the lever is in 3, 2 or 1. Try lifting off at 30 km/h in D, then in 3, and watch the revs.',
    ],
    advanced: [
      'In D the gearbox lets the sprag freewheel instead, so it coasts more smoothly and saves a little fuel. 4th needs neither, because it drives through the 3-4 clutch and band.',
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
      'It freewheels when you lift off in 1st, too, so the truck coasts with no engine braking. Put the lever in 1 and the lo/reverse clutch holds instead.',
    ],
  },
  loRev: {
    title: 'Lo/reverse clutch',
    simple: ['A multi-plate clutch that holds the reaction carrier still in both directions. Applied in reverse and Park.'],
    advanced: ['With the lever in 1 it’s applied as well, holding the carrier both ways, so 1st engine-brakes instead of freewheeling on the lo/roller clutch.'],
  },
  changingGear: {
    title: 'Changing gear',
    simple: [
      'Every shift is a handover: one clutch, brake or band lets go as another takes over. Turn on Slow-motion shifts in Things to try to watch each one fade from one to the next, with a caption saying what hands over to what.',
      'Some shifts time themselves: a one-way clutch simply lets go as the next element applies, so nothing can go wrong. The 3-speed’s shifts and the 4-speed’s 1-2 and 3-4 work like that. The rest are timed: one element must release just as the other applies. That’s the 4-speed’s 2-3 and every shift on the 6-speed and 8-speed.',
    ],
    advanced: [
      'Get a timed shift wrong and you feel it. Release too early and the engine flares, revving up between gears; release too late and the gearbox briefly ties itself up, so the drive sags. The 4-speed matches its 2-3 shift with oil: the oil that applies the 3-4 clutch also pushes the 2-4 band off. Modern gearboxes time it electronically, and the ZF 8-speed does a shift in about 0.2 seconds.',
      'The fade is a picture: the simulation swaps the elements instantly, and the fade lasts 0.4 seconds of truck time on every gearbox.',
    ],
  },
  shafts: {
    title: 'Input and output shafts',
    simple: [
      'The input shaft comes from the converter’s turbine; the output shaft goes back to the propshaft and the wheels. Everything in between decides how fast, and which way, the output turns.',
    ],
    advanced: [
      'In the 4-speed the output shaft carries the input set’s carrier and the reaction set’s ring, so both gearsets can drive the wheels. In the 8-speed the engine drives gearset 2’s carrier, and gearset 4’s carrier is the output. In the 6-speed the engine drives the front set’s ring and clutch E, and the Ravigneaux ring is the output.',
    ],
  },
  eightSpeed: {
    title: 'The ZF 8-speed',
    simple: [
      'ZF started building the 8HP in 2008. This is the 8HP70 as fitted to the 2013 Ram 1500 with the 5.7 L Hemi: the same recipe as the 1993 truck, a big V8 pickup, 20 years on.',
      'It gets eight gears from just four simple gearsets and five brakes and clutches. The gears sit closer together than the 4-speed’s, so the engine can stay nearer its best speed. Compare the rpm and fuel at a steady 100 km/h.',
    ],
    advanced: [
      'Ratios run from 4.70 in 1st to 0.67 in 8th, a spread of 7.0 against the 4L60-E’s 4.4. 6th is direct (1.00), and 7th and 8th are overdrives.',
      'ZF said the first 8HP used about 6% less fuel than its own 6-speed. Here the engine and weight differ too, so the gap you see is 20 years of progress, not gears alone.',
      'It has no one-way clutches, so every gear engine-brakes when you lift off. That’s why its lever needs no 3, 2 and 1.',
    ],
  },
  gearsets8: {
    title: 'The four gearsets',
    simple: [
      'Four simple planetary gearsets in a row, each a sun, planets on a carrier and a ring, like the one in the Sandbox. Shafts join them for good in pairs, so turning one part turns parts of the others too.',
      'Gearset 4 makes 1st gear on its own: its ring is held and its sun drives, giving 4.70 to 1. The other three fade back in 1st because they carry no load.',
    ],
    advanced: [
      'The links: suns 1 and 2 share a shaft, and so do carrier 1 and ring 4, ring 2 and sun 3, and ring 3 and sun 4. The engine drives carrier 2, and carrier 4 is the output.',
      'Sun and ring tooth counts are real (48/96, 48/96, 69/111 and 23/85); planet counts assume standard gears. The order along the shaft is chosen to be easy to read, not the real layout.',
    ],
  },
  brakes8: {
    title: 'Brakes A and B',
    simple: [
      'A brake holds part of the gearbox still against the case. Brake A holds the shared sun of gearsets 1 and 2; brake B holds the ring of gearset 1.',
      'They’re drawn as rings out at the edge, because that’s where they grip the case. Ink means applied.',
    ],
    advanced: [
      'Both are applied in 1st, 2nd and reverse. With its sun and ring held, gearset 1 can’t turn at all, and that holds the ring of gearset 4 still too.',
    ],
  },
  clutches8: {
    title: 'Clutches C, D and E',
    simple: [
      'A clutch joins two shafts so they turn together. C joins the input to the sun of gearset 4; D joins gearset 3’s carrier to the output; E joins gearset 3’s sun to its ring, locking that set solid.',
      '6th gear uses all three and no brakes, so everything turns together at engine speed: a 1 to 1 direct drive.',
    ],
    advanced: ['They’re multi-plate clutches, squeezed together by oil pressure, like the 4-speed’s.'],
  },
  threeElements: {
    title: 'Three in every gear',
    simple: [
      'In every gear exactly three of the five brakes and clutches are applied. Count the ink tags.',
      'Each one-gear shift swaps just one of them: one lets go as another applies. With so little changing at once, shifts can be quick and smooth.',
    ],
    advanced: [
      'Going up: 1→2 swaps C for E, 2→3 A for C, 3→4 C for D, 4→5 E for C, 5→6 B for E, 6→7 E for A and 7→8 C for E.',
      'A kickdown can jump several gears at once: floor it from a 100 km/h cruise and it drops from 8th straight to 4th.',
    ],
  },
  sixSpeed: {
    title: 'The ZF 6-speed',
    simple: [
      'The ZF 6HP26, here in a 2005 BMW 545i with the 4.4 L V8. It gets six gears from just three gearsets and five clutches and brakes, with exactly two applied in every gear. Each one-gear shift swaps just one of them.',
      'The trick is called a Lepelletier gear train: a simple front gearset feeds a slower speed into a Ravigneaux set, which does the rest. It has no one-way clutches at all, so every gear engine-brakes and every shift is one clutch handing over to another.',
    ],
    advanced: [
      'Ratios run from 4.17 in 1st to 0.69 in 6th; reverse is 3.40. The real lock-up clutch slips under control from 2nd to 6th and only fully locks from 80 km/h; here it is simply on or off.',
      'The 545i is a car, not a pickup: lighter and more slippery, so its fuel figure can’t be compared directly with the trucks’.',
    ],
  },
  frontSet6: {
    title: 'The front gearset',
    simple: [
      'A simple gearset whose sun is held still by the case. The input turns its ring, so its carrier always turns slower, at about two thirds of input speed, and that slower speed feeds clutches A and B.',
      'In 6th neither A nor B is applied, so the whole front set does nothing: watch it fade.',
    ],
    advanced: ['Sun 37 teeth, ring 71: the carrier turns at 71 ÷ 108 = 0.657 of input speed in every gear.'],
  },
  ravigneaux: {
    title: 'The Ravigneaux set',
    simple: [
      'Two suns, long and short pinions, one carrier and one ring, packed into one compact set. The large sun meshes the long pinions; the small sun meshes the short pinions, which mesh the long ones; the long pinions mesh the ring, which drives the wheels.',
      'Clutch A drives the small sun, clutch B the large sun, and clutch E the carrier; brake C holds the large sun and brake D holds the carrier.',
    ],
    advanced: [
      'In 3rd A and B drive both suns at the same speed, so the whole set turns as one block. The ratio is still 1.52, not 1:1, because both suns are fed from the slower front carrier.',
      'Sun and ring tooth counts are real (ring 85, large sun 38, small sun 31). The real long pinions aren’t standard gears (they would need 23.5 teeth), so the pinion teeth are drawn approximately; every part turns at its exact speed.',
    ],
  },
  clutches6: {
    title: 'Clutches A, B and E',
    simple: [
      'A clutch joins two shafts so they turn together. A and B take the slower speed from the front set to the small and large suns; E drives the Ravigneaux carrier at full input speed.',
      'Clutch A is applied in 1st to 4th, B in 3rd, 5th and reverse, and E in 4th to 6th.',
    ],
    advanced: ['Every shift is clutch-to-clutch: the gearbox computer lets one clutch slip off as it squeezes the next one on, with no one-way clutch to make it easy.'],
  },
  brakes6: {
    title: 'Brakes C and D',
    simple: [
      'A brake holds part of the gearbox still against the case. Brake C holds the large sun (2nd and 6th); brake D holds the Ravigneaux carrier (1st and reverse).',
      'They’re drawn as rings out at the edge, because that’s where they grip the case.',
    ],
    advanced: ['The 4-speed holds 1st with a one-way roller clutch; the 6HP26 uses brake D instead, which is why it engine-brakes even in 1st.'],
  },
  threeSpeed: {
    title: 'The GM 3-speed',
    simple: [
      'The Turbo-Hydramatic 350, here in a 1973 Chevrolet C10 with the 350 V8. It gets three gears from a Simpson gearset: two identical gearsets sharing one sun. Most automatics of the 1960s to 80s worked this way, from GM, Chrysler and Ford alike.',
      'There’s no lock-up clutch, so the converter always slips a little, even at a steady cruise. That slip is heat, and fuel, that later gearboxes learnt to save.',
    ],
    advanced: [
      'Ratios are 2.52, 1.52 and 1.00, with reverse quoted between 1.93 and 2.07; the tooth counts used here give 1.94. It arrived for 1969, and GM added a lock-up clutch only around 1980 (the TH350-C).',
      'Each upshift applies just one more element, and a one-way clutch lets go by itself, so there’s no handover to time. The price is that 1st and 2nd freewheel when you lift off in D.',
    ],
  },
  simpson: {
    title: 'Simpson gearset',
    simple: [
      'Two identical gearsets on one long sun. The forward clutch drives the front ring; the front carrier and the rear ring both turn the output.',
      'In 1st the rear carrier is held and both sets share the work. In 2nd the sun is held and the front set does it alone: watch the rear set fade out. In 3rd ring and sun turn together, so the whole thing locks at 1:1.',
    ],
    advanced: [
      'With 34-tooth suns and 66-tooth rings: 1st is (34 + 66 + 66) ÷ 66 = 2.52, 2nd is (34 + 66) ÷ 66 = 1.52. Reverse drives the sun with the rear carrier held, so the rear ring turns backwards at 66 ÷ 34 = 1.94.',
      'It’s named after Howard Simpson, the engineer who patented it. One shared sun and two equal sets made it cheap to build and easy to shift.',
    ],
  },
  clutches3: {
    title: 'Forward and direct clutches',
    simple: [
      'The forward clutch joins the engine to the front ring. It’s applied in every forward gear and released in Reverse and Neutral.',
      'The direct clutch drives the sun. With the forward clutch it makes 3rd, ring and sun turning together; on its own, with the rear carrier held, it makes Reverse.',
    ],
    advanced: ['The 2-3 shift is just the direct clutch applying. As the sun speeds up, the sprag that was holding it simply overruns.'],
  },
  intermediate3: {
    title: 'Intermediate clutch, sprag and overrun band',
    simple: [
      '2nd needs the sun held still. In D the intermediate clutch locks a sprag (a one-way clutch) to the case, and the sprag stops the sun turning backwards.',
      'A sprag only holds one way, so lift off in D 2nd and it lets go: no engine braking. Put the lever in 2 and the overrun band wraps the sun’s drum and holds it both ways.',
    ],
    advanced: [
      'The service chart shows the intermediate clutch still applied in 3rd, but ineffective: the sprag just overruns. In the real gearbox the band wraps the direct clutch’s drum, which turns with the sun; here it’s drawn on the sun’s shell.',
    ],
  },
  lowRev3: {
    title: 'Low roller and low and reverse clutch',
    simple: [
      'Both hold the rear carrier. In D 1st the low roller (a one-way clutch) holds it, and when 2nd comes in it simply overruns, so the 1-2 shift is just one clutch applying.',
      'It also lets go when you lift off in 1st. In 1 and in Reverse the low and reverse clutch holds the carrier both ways, so 1st engine-brakes.',
    ],
  },
}

/** The parts each gearbox's panel lists (and so can explain from the keyboard). */
export const threeSpeedParts: PartId[] = [
  'threeSpeed',
  'changingGear',
  'converter',
  'impeller',
  'turbine',
  'stator',
  'clutches3',
  'intermediate3',
  'simpson',
  'lowRev3',
  'shafts',
]
export const fourSpeedParts: PartId[] = [
  'changingGear',
  'converter',
  'impeller',
  'turbine',
  'stator',
  'lockup',
  'forward',
  'overrun',
  'clutch34',
  'reverseInput',
  'band24',
  'inputSet',
  'reactionSet',
  'loRoller',
  'loRev',
  'shafts',
]
export const sixSpeedParts: PartId[] = [
  'sixSpeed',
  'changingGear',
  'converter',
  'impeller',
  'turbine',
  'stator',
  'lockup',
  'frontSet6',
  'clutches6',
  'brakes6',
  'ravigneaux',
  'shafts',
]
export const eightSpeedParts: PartId[] = [
  'eightSpeed',
  'changingGear',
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

/** "Things to try" on the 4-speed. */
export const thingsToTry: ThingToTry[] = [
  'Keep the brake on and floor the throttle. That’s a stall test: watch the oil churn and the heat climb.',
  'Brake off and a gentle throttle (about 25%). Watch the clutches and band swap over at each shift.',
  {
    text: 'Turn on Slow-motion shifts and pull away gently: 1-2 and 3-4 let go by themselves, but 2-3 is a timed handover from the band to the 3-4 clutch.',
    tryIt: [{ label: 'Watch the shifts', fromRest: true, slowMotion: true, set: { throttle: 0.25 } }],
  },
  {
    text: 'Hold a steady 70 km/h until the lock-up clutch clicks in. The rpm drops and the oil stops heating.',
    tryIt: [{ label: 'Cruise until lock-up', hold: 70 }],
  },
  {
    text: 'Now set Lock-up to Off at cruise. The engine runs faster, the heat comes back and the fuel figure climbs.',
    tryIt: [{ label: 'Lock-up off at cruise', hold: 70, set: { lockup: 'off' } }],
  },
  {
    text: 'Hold a steady 100 km/h and read the fuel: about 17 US mpg, close to the real truck. Then try 60 and 120 km/h.',
    tryIt: [{ label: 'Hold 100 km/h', hold: 100 }],
  },
  'Floor it from a standstill. It holds each gear longer and never takes 4th at full throttle, just like the real 4L60-E.',
  {
    text: 'Stop, then pick R. The reverse input and lo/reverse clutches take over, and the reaction set does the work.',
    tryIt: [{ label: 'Reverse', fromRest: true, set: { selector: 'R', throttle: 0.2 } }],
  },
  {
    text: 'Get to 30 km/h in D and lift off: the revs drop to idle and it rolls on. Now try it in 1.',
    tryIt: [
      { label: 'Lift off in D', liftOff: 30 },
      { label: 'Lift off in 1', liftOff: 30, set: { selector: '1' } },
    ],
  },
  {
    text: 'Break the stator above, then do a stall test: the revs stall about 450 lower, and it pulls away as if it were in 2nd.',
    tryIt: [{ label: 'Broken stator stall test', fromRest: true, set: { fault: 'statorFreewheel', brake: 1, throttle: 1 } }],
  },
  'Click any part to find out what it does.',
]

/** "Things to try" on the 3-speed. */
export const threeSpeedThingsToTry: ThingToTry[] = [
  'Brake off and a gentle throttle (about 25%). Count the shifts: just two, and each one applies a single clutch.',
  {
    text: 'Turn on Slow-motion shifts and pull away gently: both shifts time themselves, because a one-way clutch simply lets go each time.',
    tryIt: [{ label: 'Watch the shifts', fromRest: true, slowMotion: true, set: { throttle: 0.25 } }],
  },
  'Watch the gearsets: in 1st both work, in 2nd the rear set fades out, and in 3rd everything turns as one block at 1:1.',
  {
    text: 'Get to 40 km/h in D and lift off: the revs drop and it rolls on. Try again in 2, then at 20 km/h in 1: now the revs stay up and it slows.',
    tryIt: [
      { label: 'Lift off in D', liftOff: 40 },
      { label: 'Lift off in 2', liftOff: 40, set: { selector: '2' } },
      { label: 'Lift off in 1', liftOff: 20, set: { selector: '1' } },
    ],
  },
  {
    text: 'Hold a steady 100 km/h: about 2,500 rpm, the converter never locks, and about 12 US mpg. Then try the same on the 4-speed.',
    tryIt: [{ label: 'Hold 100 km/h', hold: 100 }],
  },
  'Keep the brake on and floor it for a stall test, then compare the stall speed with the others.',
  'Click any part to find out what it does.',
]

/** "Things to try" on the 6-speed. */
export const sixSpeedThingsToTry: ThingToTry[] = [
  'Brake off and a gentle throttle (about 25%). Count the six gears and the two ink tags in every gear: each shift swaps just one.',
  {
    text: 'Turn on Slow-motion shifts and pull away gently: every shift is a timed handover, one clutch or brake releasing just as the next applies.',
    tryIt: [{ label: 'Watch the shifts', fromRest: true, slowMotion: true, set: { throttle: 0.25 } }],
  },
  'Watch 3rd: clutches A and B drive both suns together, so the Ravigneaux turns as one block.',
  'Watch 6th: the front set fades out, because it’s doing nothing and the Ravigneaux does it all.',
  {
    text: 'Lift off in any gear: the revs stay up and it slows, because there are no one-way clutches to freewheel.',
    tryIt: [{ label: 'Lift off at 40 km/h', liftOff: 40 }],
  },
  'Keep the brake on and floor it for a stall test, then compare the stall speed with the other two.',
  {
    text: 'Hold a steady 100 km/h: about 1,900 rpm in 6th and 22 US mpg. It’s a lighter car than the trucks, so it isn’t a fair fuel race.',
    tryIt: [{ label: 'Hold 100 km/h', hold: 100 }],
  },
  'Click any part to find out what it does.',
]

/** "Things to try" on the 8-speed. */
export const eightSpeedThingsToTry: ThingToTry[] = [
  'Brake off and a gentle throttle (about 25%). Count the shifts all the way up to 8th, and the three ink tags in every gear.',
  {
    text: 'Turn on Slow-motion shifts and pull away gently: all seven shifts are timed handovers, one element releasing just as the next applies.',
    tryIt: [{ label: 'Watch the shifts', fromRest: true, slowMotion: true, set: { throttle: 0.25 } }],
  },
  'Watch the lock-up clutch apply at about 20 km/h, far earlier than the 4-speed’s 55.',
  {
    text: 'Hold a steady 100 km/h: about 1,400 rpm in 8th and 21 US mpg. Then try the same on the 4-speed.',
    tryIt: [{ label: 'Hold 100 km/h', hold: 100 }],
  },
  'From that cruise, floor it. It kicks straight down from 8th to 4th.',
  'Look at 1st gear: only gearset 4 is lit, because it makes 1st on its own.',
  'Keep the brake on and floor it for a stall test, then compare the stall speed with the 4-speed.',
  {
    text: 'Lift off at 30 km/h: the revs stay up and it slows, because the 8-speed has no one-way clutches to freewheel.',
    tryIt: [{ label: 'Lift off at 30 km/h', liftOff: 30 }],
  },
  {
    text: 'Break the stator above, then do a stall test: the revs stall about 500 lower. Pulling away it hardly notices, because its short 1st gear and early lock-up barely need the converter.',
    tryIt: [{ label: 'Broken stator stall test', fromRest: true, set: { fault: 'statorFreewheel', brake: 1, throttle: 1 } }],
  },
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
