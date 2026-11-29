/**
 * Units for the live readouts (docs/PLAN.md Phase 8). The simulation works in
 * metric throughout; these only format numbers for the screen. The
 * explanations and tips keep their round metric figures.
 */
export type Units = 'metric' | 'uk' | 'us'

export const KMH_PER_MPH = 1.609344
/** L/100 km × US mpg = this. */
const US_MPG_L100 = 235.215
/** L/100 km × UK (imperial) mpg = this. */
const UK_MPG_L100 = 282.481
export const KW_PER_HP = 0.7457
export const LITRES_PER_US_GALLON = 3.785411784

/** First visit: US English → US, UK English → UK, anything else → metric. */
export function defaultUnits(language: string | undefined): Units {
  const lang = (language ?? '').toLowerCase()
  if (lang === 'en-us') return 'us'
  if (lang === 'en-gb') return 'uk'
  return 'metric'
}

/** Road speed, e.g. "54 km/h" or "34 mph". */
export function formatSpeed(kmh: number, units: Units): string {
  const v = Math.abs(kmh)
  return units === 'metric' ? `${v.toFixed(0)} km/h` : `${(v / KMH_PER_MPH).toFixed(0)} mph`
}

/** Fuel use: per distance while moving (`l100km` set), per hour when stopped. */
export function formatFuel(l100km: number | null, lph: number, units: Units): string {
  if (l100km !== null && l100km > 0) {
    if (units === 'metric') return `${l100km.toFixed(1)} L/100 km`
    if (units === 'uk') return `${(UK_MPG_L100 / l100km).toFixed(0)} UK mpg`
    return `${(US_MPG_L100 / l100km).toFixed(0)} US mpg`
  }
  return units === 'us' ? `${(lph / LITRES_PER_US_GALLON).toFixed(2)} gal/h` : `${lph.toFixed(1)} L/h`
}

/** Fuel burn rate only (the Advanced figure): L/h, or US gal/h. */
export function formatFuelRate(lph: number, units: Units): string {
  return units === 'us' ? `${(lph / LITRES_PER_US_GALLON).toFixed(2)} gal/h` : `${lph.toFixed(1)} L/h`
}

/** Power, e.g. "21.7 kW" or "29 hp". */
export function formatPower(kw: number, units: Units): string {
  return units === 'metric' ? `${kw.toFixed(1)} kW` : `${(kw / KW_PER_HP).toFixed(0)} hp`
}

/** An official US mpg figure in the chosen units, e.g. "17 US mpg", "20 UK mpg" or "13.8 L/100 km". */
export function formatOfficialMpg(usMpg: number, units: Units): string {
  return formatFuel(US_MPG_L100 / usMpg, 0, units)
}
