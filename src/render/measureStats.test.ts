import { describe, expect, it } from 'vitest'

import { roundMs, summarizeMeasureTimes } from './measureStats'

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i)

describe('roundMs', () => {
  it('rounds to two decimals', () => {
    expect(roundMs(1.234)).toBe(1.23)
    expect(roundMs(1.235)).toBe(1.24)
    expect(roundMs(2)).toBe(2)
  })
})

describe('summarizeMeasureTimes', () => {
  it('reports the fixed measure indices (median/p95/max over 180 samples)', () => {
    const summary = summarizeMeasureTimes(range(180), range(180).map(v => v / 2), range(180).map(v => v / 10))
    expect(summary).toEqual({
      medianMs: 90,
      p95Ms: 171,
      maxMs: 179,
      cpuMedianMs: 45,
      gpuMedianMs: 9,
      gpuP95Ms: 17.1
    })
  })

  it('sorts input values and omits GPU stats when unavailable', () => {
    const times = [30, 10, 20]
    const cpu = [3, 1, 2]
    const summary = summarizeMeasureTimes(times, cpu, [])
    // With fewer than 180 samples indices clamp to the last sorted value.
    expect(summary.medianMs).toBe(30)
    expect(summary.p95Ms).toBe(30)
    expect(summary.maxMs).toBe(30)
    expect(summary.cpuMedianMs).toBe(3)
    expect(summary.gpuMedianMs).toBeNull()
    expect(summary.gpuP95Ms).toBeNull()
    // does not mutate caller arrays
    expect(times).toEqual([30, 10, 20])
  })
})
