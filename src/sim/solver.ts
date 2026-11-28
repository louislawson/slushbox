import type { Member, SpeedResult, TransmissionConfig } from './types'

const EPS = 1e-9

/**
 * Solve every shaft speed for a set of engaged elements.
 *
 * Each simple planetary gearset gives one Willis equation,
 * s·ωS + r·ωR = (s + r)·ωC. The input shaft speed is fixed, each brake holds a
 * shaft at zero, and each clutch makes two shafts equal. The resulting small
 * linear system is solved by Gaussian elimination.
 */
export function solveSpeeds(
  config: TransmissionConfig,
  engaged: readonly string[],
  inputSpeed = 1,
): SpeedResult {
  const memberShaft = validate(config, engaged)
  const shaftIds = Object.keys(config.shafts)
  const col = new Map(shaftIds.map((id, i) => [id, i]))
  const n = shaftIds.length
  const rows: number[][] = []

  const row = (terms: Array<[string, number]>, rhs = 0) => {
    const r = new Array<number>(n + 1).fill(0)
    for (const [shaft, coeff] of terms) r[col.get(shaft)!] += coeff
    r[n] = rhs
    rows.push(r)
  }

  for (const gs of config.gearsets) {
    const at = (m: Member) => memberShaft.get(`${gs.id}.${m}`)!
    row([
      [at('sun'), gs.sun],
      [at('ring'), gs.ring],
      [at('carrier'), -(gs.sun + gs.ring)],
    ])
  }
  row([[config.input, 1]], inputSpeed)
  for (const id of engaged) {
    const el = config.elements[id]
    if (el.kind === 'brake') row([[el.shaft, 1]])
    else row([[el.shafts[0], 1], [el.shafts[1], -1]])
  }

  const solution = gaussianSolve(rows, n)
  if (!solution) return { determined: false, shafts: {}, slip: {} }

  const shafts = Object.fromEntries(shaftIds.map((id, i) => [id, clean(solution[i])]))
  const slip = Object.fromEntries(
    Object.entries(config.elements).map(([id, el]) => [
      id,
      clean(el.kind === 'brake' ? shafts[el.shaft] : shafts[el.shafts[0]] - shafts[el.shafts[1]]),
    ]),
  )
  return { determined: true, shafts, slip }
}

/** Overall ratio (input speed ÷ output speed) of a named gear. Negative for reverse. */
export function gearRatio(config: TransmissionConfig, gear: string): number {
  const engaged = config.gears[gear]
  if (!engaged) throw new Error(`${config.name}: unknown gear "${gear}"`)
  const result = solveSpeeds(config, engaged)
  if (!result.determined) throw new Error(`${config.name}: gear "${gear}" does not fully constrain the gearbox`)
  const out = result.shafts[config.output]
  if (Math.abs(out) < EPS) throw new Error(`${config.name}: gear "${gear}" holds the output still`)
  return 1 / out
}

/** Check the config and return a lookup from each gearset member to its shaft. */
function validate(config: TransmissionConfig, engaged: readonly string[]): Map<string, string> {
  const fail = (msg: string): never => {
    throw new Error(`${config.name}: ${msg}`)
  }
  const memberShaft = new Map<string, string>()
  const gearsetIds = new Set(config.gearsets.map((g) => g.id))

  for (const gs of config.gearsets) {
    if (!(gs.sun > 0 && gs.ring > gs.sun)) fail(`gearset ${gs.id}: ring must have more teeth than sun`)
  }
  for (const [shaft, members] of Object.entries(config.shafts)) {
    for (const ref of members) {
      const [gsId] = ref.split('.')
      if (!gearsetIds.has(gsId)) fail(`shaft ${shaft}: unknown gearset in "${ref}"`)
      if (memberShaft.has(ref)) fail(`${ref} is on more than one shaft`)
      memberShaft.set(ref, shaft)
    }
  }
  for (const gs of config.gearsets) {
    for (const m of ['sun', 'ring', 'carrier'] as const) {
      if (!memberShaft.has(`${gs.id}.${m}`)) fail(`${gs.id}.${m} is not on any shaft`)
    }
  }
  for (const shaft of [config.input, config.output]) {
    if (!(shaft in config.shafts)) fail(`unknown shaft "${shaft}"`)
  }
  for (const [id, el] of Object.entries(config.elements)) {
    const shafts = el.kind === 'brake' ? [el.shaft] : el.shafts
    for (const s of shafts) if (!(s in config.shafts)) fail(`element ${id}: unknown shaft "${s}"`)
  }
  for (const id of engaged) if (!(id in config.elements)) fail(`unknown element "${id}"`)
  return memberShaft
}

/**
 * Gaussian elimination with partial pivoting on an augmented matrix.
 * Returns null when the system is underdetermined; throws when it is
 * contradictory (a "tie-up": engaged elements that fight each other).
 */
function gaussianSolve(input: number[][], n: number): number[] | null {
  const m = input.map((r) => [...r])
  let rank = 0
  const pivotCols: number[] = []
  for (let c = 0; c < n && rank < m.length; c++) {
    let best = rank
    for (let r = rank + 1; r < m.length; r++) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r
    if (Math.abs(m[best][c]) < EPS) continue
    ;[m[rank], m[best]] = [m[best], m[rank]]
    const p = m[rank][c]
    for (let k = c; k <= n; k++) m[rank][k] /= p
    for (let r = 0; r < m.length; r++) {
      if (r === rank || Math.abs(m[r][c]) < EPS) continue
      const f = m[r][c]
      for (let k = c; k <= n; k++) m[r][k] -= f * m[rank][k]
    }
    pivotCols.push(c)
    rank++
  }
  for (let r = rank; r < m.length; r++) {
    if (Math.abs(m[r][n]) > 1e-6) throw new Error('tie-up: the engaged elements contradict each other')
  }
  if (rank < n) return null
  const x = new Array<number>(n).fill(0)
  pivotCols.forEach((c, r) => (x[c] = m[r][n]))
  return x
}

/** Snap floating-point noise (e.g. -0.0000000001) to zero. */
function clean(v: number): number {
  return Math.abs(v) < EPS ? 0 : v
}
