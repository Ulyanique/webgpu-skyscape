import { describe, expect, it } from 'vitest'

import { readParams } from './params'

const now = new Date('2026-10-05T03:00:00Z') // 12:00 JST

describe('readParams', () => {
  it('defaults to 14:30 JST today', () => {
    const params = readParams('', now)
    expect(params.date.toISOString()).toBe('2026-10-05T05:30:00.000Z')
    expect(params.paused).toBe(false)
  })

  it('reads date and time in JST', () => {
    const params = readParams('?date=2026-12-24&time=06:05', now)
    expect(params.date.toISOString()).toBe('2026-12-23T21:05:00.000Z')
  })

  it('uses today in JST when UTC is still the day before', () => {
    const lateUTC = new Date('2026-10-04T20:00:00Z') // 05:00 JST on 10-05
    expect(readParams('?time=12:00', lateUTC).date.toISOString()).toBe('2026-10-05T03:00:00.000Z')
  })

  it('reads numbers and flags', () => {
    const params = readParams('?t=45&paused&coverage=0.5', now)
    expect(params.flightStart).toBe(45)
    expect(params.paused).toBe(true)
    expect(params.coverage).toBe(0.5)
  })

  it('reads cloud feature switches', () => {
    expect(readParams('?cloudfx=-POWDER,+HAZE,SHADOW_LENGTH,bad-name', now).cloudFeatures).toEqual({
      POWDER: false,
      HAZE: true,
      SHADOW_LENGTH: true
    })
    expect(readParams('', now).cloudFeatures).toEqual({})
  })

  it('reads the wind', () => {
    expect(readParams('?wind=10,-5.5', now).wind).toEqual({ east: 10, north: -5.5 })
    expect(readParams('', now).wind).toEqual({ east: 0, north: 0 })
    for (const bad of ['10', '10,abc', '200,0', '１０,0', '10, 5']) {
      expect(readParams(`?wind=${encodeURIComponent(bad)}`, now).wind).toEqual({ east: 0, north: 0 })
    }
  })

  it('reads the cloud amount', () => {
    expect(readParams('?cloudamount=few', now).cloudAmount).toBe('few')
    expect(readParams('?cloudamount=many', now).cloudAmount).toBe('many')
    expect(readParams('', now).cloudAmount).toBe('normal')
    expect(readParams('?cloudamount=lots', now).cloudAmount).toBe('normal')
  })

  it('falls back on malformed or out-of-range values', () => {
    const params = readParams('?time=25:00&coverage=abc&t=', now)
    expect(params.date.toISOString()).toBe('2026-10-05T05:30:00.000Z')
    expect(params.coverage).toBe(0.3)
    expect(params.flightStart).toBe(0)
  })

  it('reads path only when it is a safe slug', () => {
    expect(readParams('?path=course', now).path).toBe('course')
    expect(readParams('?path=my-path-2', now).path).toBe('my-path-2')
    expect(readParams('?path=../etc/passwd', now).path).toBeNull()
    expect(readParams('?path=Course', now).path).toBeNull()
    expect(readParams('?path=', now).path).toBeNull()
  })

  it('reads boolean flags and terrain debug modes', () => {
    const off = readParams('?terrain=0&clouds=0&groundshadow=0&raymarch=0&hud=0&dropsdebug&huddebug&measure&debug&paused', now)
    expect(off.terrain).toBe(false)
    expect(off.clouds).toBe(false)
    expect(off.groundShadow).toBe(false)
    expect(off.raymarch).toBe(false)
    expect(off.hud).toBe(false)
    expect(off.dropsDebug).toBe(true)
    expect(off.hudDebug).toBe(true)
    expect(off.measure).toBe(true)
    expect(off.debugText).toBe(true)
    expect(off.paused).toBe(true)
    expect(readParams('?terraindebug=1', now).terrainDebug).toBe('levels')
    expect(readParams('?terraindebug=2', now).terrainDebug).toBe('unlit')
    expect(readParams('?terraindebug=3', now).terrainDebug).toBe('water')
    expect(readParams('?terraindebug=4', now).terrainDebug).toBe('plain')
    expect(readParams('?terraindebug=5', now).terrainDebug).toBe('normals')
    expect(readParams('?terraindebug=9', now).terrainDebug).toBeNull()
  })
})
