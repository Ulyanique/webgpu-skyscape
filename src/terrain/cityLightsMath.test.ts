import { describe, expect, it } from 'vitest'

import { cityLightsOnForSunAltitude, densityFactor, hash, REFERENCE_DENSITY } from './cityLightsMath'

describe('cityLightsOnForSunAltitude', () => {
  it('is off in daylight and fully on at night', () => {
    expect(cityLightsOnForSunAltitude(10)).toBe(0)
    expect(cityLightsOnForSunAltitude(-1)).toBe(0)
    expect(cityLightsOnForSunAltitude(-6)).toBe(1)
    expect(cityLightsOnForSunAltitude(-20)).toBe(1)
  })

  it('fades in smoothly between -1° and -6°', () => {
    const mid = cityLightsOnForSunAltitude(-3.5)
    expect(mid).toBeCloseTo(0.5, 6)
    expect(cityLightsOnForSunAltitude(-2)).toBeGreaterThan(0)
    expect(cityLightsOnForSunAltitude(-2)).toBeLessThan(mid)
    expect(cityLightsOnForSunAltitude(-5)).toBeGreaterThan(mid)
    expect(cityLightsOnForSunAltitude(-5)).toBeLessThan(1)
  })
})

describe('densityFactor', () => {
  it('is 1 at the reference density and clamps to the configured range', () => {
    expect(densityFactor(REFERENCE_DENSITY)).toBe(1)
    expect(densityFactor(0)).toBe(0.6)
    expect(densityFactor(1000)).toBe(0.6)
    expect(densityFactor(50_000)).toBe(2)
  })
})

describe('hash', () => {
  it('is deterministic and stays within [0, 1)', () => {
    const a = hash(139.02, 35.23)
    const b = hash(139.02, 35.23)
    expect(a).toBe(b)
    expect(a).toBeGreaterThanOrEqual(0)
    expect(a).toBeLessThan(1)
  })

  it('varies with position', () => {
    expect(hash(1, 2)).not.toBe(hash(2, 1))
    expect(hash(10, 20)).not.toBe(hash(10.001, 20))
  })
})
