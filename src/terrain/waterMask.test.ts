import { describe, expect, it } from 'vitest'

import { buildHeightWaterMask, buildWaterMask, MASK_SIZE } from './waterMask'

const noAreas = { layer: null, u0: 0, v0: 0, size: 1 }

describe('buildHeightWaterMask', () => {
  it('treats a missing height grid as all water (sea tile)', () => {
    const { mask, hasWater } = buildHeightWaterMask({ grid: null, u0: 0, v0: 0, size: 1 })
    expect(hasWater).toBe(true)
    expect(mask).toHaveLength(MASK_SIZE * MASK_SIZE)
    expect(mask.every(v => v === 255)).toBe(true)
  })

  it('marks NaN height samples as water and leaves land as 0', () => {
    // 2x2 grid: only top-left is missing (sea/lake hole).
    const heights = new Float32Array([NaN, 10, 20, 30])
    const { mask, hasWater } = buildHeightWaterMask({ grid: { size: 2, heights }, u0: 0, v0: 0, size: 1 })
    expect(hasWater).toBe(true)
    // Top-left of the mask samples the NaN cell.
    expect(mask[0]).toBe(255)
    // Bottom-right samples the 30 cell.
    expect(mask[MASK_SIZE * MASK_SIZE - 1]).toBe(0)
  })

  it('reports no water when all heights are valid', () => {
    const heights = new Float32Array([1, 2, 3, 4])
    const { mask, hasWater } = buildHeightWaterMask({ grid: { size: 2, heights }, u0: 0, v0: 0, size: 1 })
    expect(hasWater).toBe(false)
    expect(mask.every(v => v === 0)).toBe(true)
  })
})

describe('buildWaterMask', () => {
  it('returns null when there is no water at all', () => {
    const heights = new Float32Array([1, 2, 3, 4])
    expect(buildWaterMask({ grid: { size: 2, heights }, u0: 0, v0: 0, size: 1 }, noAreas)).toBeNull()
  })

  it('returns a full mask for a missing grid even without vector areas', () => {
    const mask = buildWaterMask({ grid: null, u0: 0, v0: 0, size: 1 }, noAreas)
    expect(mask).not.toBeNull()
    expect(mask?.[0]).toBe(255)
  })
})
