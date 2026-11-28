import type { RatioKind, Role, SandboxStatus } from '../sim/sandbox'
import type { Member } from '../sim/types'

/** All the planetary sandbox's words live here, not in the components. */

export const partNames: Record<Member, string> = {
  sun: 'Sun gear',
  carrier: 'Planet carrier',
  ring: 'Ring gear',
}

export const partHints: Record<Member, string> = {
  sun: 'The small gear in the middle.',
  carrier: 'Holds the planets. They spin on its pins and orbit the sun.',
  ring: 'The big outer gear, with teeth on the inside.',
}

export const roleNames: Record<Role, string> = {
  drive: 'Drive',
  hold: 'Hold',
  free: 'Free',
  output: 'Output',
}

export const ratioKinds: Record<RatioKind, { title: string; body: string }> = {
  reduction: {
    title: 'Reduction',
    body: 'The output turns slower than the input, but with more twisting force. That’s how low gears haul a car away from the lights.',
  },
  overdrive: {
    title: 'Overdrive',
    body: 'The output turns faster than the input, with less force. Lovely for relaxed motorway cruising.',
  },
  direct: {
    title: 'Direct drive',
    body: 'Everything turns together, one to one. The gearset is locked up like a single solid lump.',
  },
  reverse: {
    title: 'Reverse',
    body: 'The output turns backwards. Every automatic finds reverse this way, with no extra gear needed.',
  },
}

export const statusMessages: Record<Exclude<SandboxStatus, 'ok'>, string> = {
  noDrive: 'Pick a part to Drive. That’s where the engine’s power comes in.',
  free: 'Nothing is held, so there’s nothing to push against. The parts just idle and no power gets through.',
  locked: 'Locked solid! With two parts held, the driven part can’t turn at all.',
}

export const noOutputMessage = 'Pick a part as the Output to read the ratio.'

export const thingsToTry: string[] = [
  'Drive the sun and hold the ring. That’s the 4L60-E’s 1st gear reduction.',
  'Now hold the carrier instead and watch the ring. It turns backwards: that’s reverse.',
  'Drive the carrier and hold the sun. The ring overtakes it: that’s overdrive, the 4L60-E’s 4th gear.',
  'Drive two parts at once. Everything locks together and turns as one: direct drive.',
  'Set everything apart from the driven part to Free. Without something to push against, nothing happens.',
  'Make the planets bigger and watch the ratio change.',
]

export const advanced = {
  summary: 'How does this really work?',
  intro:
    'Every simple planetary gearset obeys one equation, linking the speeds of its three parts through their tooth counts:',
  equation: 's·ωsun + r·ωring = (s + r)·ωcarrier',
  explain:
    'Here s and r are the sun and ring tooth counts. Fix one speed by holding a part (ω = 0), set another by driving it, and the equation gives you the third. Planets don’t appear: they just pass the motion around.',
  representative:
    'Planet tooth counts in the presets assume standard gears; the real 4L60-E sun and ring counts are 34/70 and 34/78.',
}
