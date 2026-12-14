/** Rounds milliseconds for the measure report. */
export const roundMs = (value: number): number => Number(value.toFixed(2))

export interface MeasureSummary {
  medianMs: number
  p95Ms: number
  maxMs: number
  cpuMedianMs: number
  gpuMedianMs: number | null
  gpuP95Ms: number | null
}

/**
 * Summarizes 180 sampled frame times (the ?measure mode in src/main.ts).
 * Indices match the original report: median=90, p95=171, max=179.
 */
export function summarizeMeasureTimes(times: number[], cpuTimes: number[], gpuTimes: number[]): MeasureSummary {
  const sorted = (values: number[]) => [...values].sort((p, q) => p - q)
  const pick = (values: number[], index: number): number => roundMs(values[Math.min(index, values.length - 1)])
  const t = sorted(times)
  const c = sorted(cpuTimes)
  const g = sorted(gpuTimes)
  return {
    medianMs: pick(t, 90),
    p95Ms: pick(t, 171),
    maxMs: pick(t, 179),
    cpuMedianMs: pick(c, 90),
    gpuMedianMs: g.length ? pick(g, 90) : null,
    gpuP95Ms: g.length ? pick(g, 171) : null
  }
}
