/** A member of a simple planetary gearset. */
export type Member = 'sun' | 'ring' | 'carrier'

/**
 * A planetary gearset, defined by its sun and ring tooth counts. Simple sets
 * have one ring of planets. A double-pinion set has pairs of planets between
 * sun and ring (one half of a Ravigneaux), so with the carrier held the sun and
 * ring turn the same way.
 */
export interface Gearset {
  id: string
  sun: number
  ring: number
  /** Defaults to 'simple'. */
  kind?: 'simple' | 'doublePinion'
}

/** A reference to one member of one gearset, e.g. "GS1.sun". */
export type MemberRef = `${string}.${Member}`

/** How an element is drawn and explained. The maths only cares about `kind`. */
export type ElementDisplay = 'clutch' | 'brake' | 'band' | 'oneWay'

/**
 * A shift element. A brake holds a shaft still; a clutch makes two shafts turn
 * together. Bands are brakes and (in v1) one-way clutches are treated as
 * brakes in the gears where they hold.
 */
export type ShiftElement =
  | {
      kind: 'brake'
      name: string
      display: ElementDisplay
      shaft: string
      /** Always applied, in every gear (e.g. the 6HP's front sun, splined to the case). Never shown as a shift element. */
      permanent?: boolean
      /** Acts through a one-way clutch, so it lets go or takes hold by itself and its shifts need no timing. */
      oneWay?: boolean
    }
  | { kind: 'clutch'; name: string; display: ElementDisplay; shafts: [string, string]; oneWay?: boolean }

export interface TransmissionConfig {
  id: string
  name: string
  gearsets: Gearset[]
  /** Each shaft lists the gearset members permanently joined to it. A shaft may have none (e.g. a clutch housing). */
  shafts: Record<string, MemberRef[]>
  input: string
  output: string
  elements: Record<string, ShiftElement>
  /** Engaged elements per gear. */
  gears: Record<string, string[]>
}

export interface SpeedResult {
  /** False when the engaged elements leave the gearbox free to turn (e.g. neutral). */
  determined: boolean
  /** Speed of every shaft, in the same units as the input speed. Empty when not determined. */
  shafts: Record<string, number>
  /** Speed difference across every element (zero for engaged ones). Empty when not determined. */
  slip: Record<string, number>
}
