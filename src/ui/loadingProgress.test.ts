import { describe, expect, it } from 'vitest'

import { LOADING_PROGRESS, terrainLoadingProgress, terrainTileShare, warmupLoadingProgress } from './loadingProgress'

describe('LOADING_PROGRESS', () => {
  it('is monotonic and ends near completion', () => {
    const values = Object.values(LOADING_PROGRESS)
    for (let i = 1; i < values.length; i++) expect(values[i]).toBeGreaterThan(values[i - 1])
    expect(LOADING_PROGRESS.webgpu).toBeGreaterThan(0)
    expect(LOADING_PROGRESS.terrain).toBeLessThan(1)
  })
})

describe('terrainTileShare', () => {
  it('starts at 0 and approaches 1 as tiles arrive', () => {
    expect(terrainTileShare(0)).toBe(0)
    expect(terrainTileShare(60)).toBeCloseTo(1 - Math.exp(-1), 6)
    expect(terrainTileShare(1000)).toBeGreaterThan(0.99)
    expect(terrainTileShare(-5)).toBe(0)
  })
})

describe('terrainLoadingProgress', () => {
  it('maps tile readiness into the terrain loading range', () => {
    expect(terrainLoadingProgress(0)).toBe(LOADING_PROGRESS.shaders)
    expect(terrainLoadingProgress(1000)).toBeGreaterThan(LOADING_PROGRESS.terrain - 0.001)
    expect(terrainLoadingProgress(1000)).toBeLessThan(LOADING_PROGRESS.terrain)
  })
})

describe('warmupLoadingProgress', () => {
  it('maps warmup frames to the final progress range', () => {
    expect(warmupLoadingProgress(0, 30)).toBe(LOADING_PROGRESS.terrain)
    expect(warmupLoadingProgress(15, 30)).toBeCloseTo((LOADING_PROGRESS.terrain + 1) / 2, 6)
    expect(warmupLoadingProgress(30, 30)).toBe(1)
    expect(warmupLoadingProgress(100, 30)).toBe(1)
  })

  it('treats a non-positive total as complete', () => {
    expect(warmupLoadingProgress(0, 0)).toBe(1)
  })
})
