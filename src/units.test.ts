import { describe, expect, it } from 'vitest'
import { defaultUnits, formatFuel, formatFuelRate, formatOfficialMpg, formatPower, formatSpeed } from './units'

describe('units for the live readouts', () => {
  it('picks the default from the browser language', () => {
    expect(defaultUnits('en-US')).toBe('us')
    expect(defaultUnits('en-GB')).toBe('uk')
    expect(defaultUnits('en-AU')).toBe('metric')
    expect(defaultUnits('fr-FR')).toBe('metric')
    expect(defaultUnits(undefined)).toBe('metric')
  })

  it('converts speed: 100 km/h is 62 mph', () => {
    expect(formatSpeed(100, 'metric')).toBe('100 km/h')
    expect(formatSpeed(100, 'uk')).toBe('62 mph')
    expect(formatSpeed(-16.1, 'us')).toBe('10 mph') // reversing shows the size, not the sign
  })

  it('converts fuel: 13.84 L/100 km is 17 US mpg and 20 UK mpg', () => {
    expect(formatFuel(13.84, 10, 'metric')).toBe('13.8 L/100 km')
    expect(formatFuel(13.84, 10, 'us')).toBe('17 US mpg')
    expect(formatFuel(13.84, 10, 'uk')).toBe('20 UK mpg')
  })

  it('shows fuel per hour when stopped: litres, or US gallons in US units', () => {
    expect(formatFuel(null, 2, 'metric')).toBe('2.0 L/h')
    expect(formatFuel(null, 2, 'uk')).toBe('2.0 L/h')
    expect(formatFuel(null, 3.785411784, 'us')).toBe('1.00 gal/h')
    expect(formatFuelRate(3.785411784, 'us')).toBe('1.00 gal/h')
  })

  it('converts power: 245 kW is 329 hp', () => {
    expect(formatPower(245, 'metric')).toBe('245.0 kW')
    expect(formatPower(245, 'uk')).toBe('329 hp')
  })

  it('gives an official US mpg figure in any units', () => {
    expect(formatOfficialMpg(17, 'us')).toBe('17 US mpg')
    expect(formatOfficialMpg(17, 'uk')).toBe('20 UK mpg')
    expect(formatOfficialMpg(17, 'metric')).toBe('13.8 L/100 km')
  })
})
