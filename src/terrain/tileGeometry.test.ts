import { describe, expect, it } from 'vitest'
import { BufferAttribute } from 'three/webgpu'

import { createLocalFrame } from '../geo/localFrame'
import { buildTileGeometry, sampleHeight, SEGMENTS, type HeightSource } from './tileGeometry'

describe('sampleHeight', () => {
  it('returns 0 when there is no height grid', () => {
    const source: HeightSource = { grid: null, u0: 0, v0: 0, size: 1 }
    expect(sampleHeight(source, 0.5, 0.5)).toBe(0)
  })

  it('samples bilinearly within the grid', () => {
    const source: HeightSource = {
      grid: { size: 2, heights: new Float32Array([10, 20, 30, 40]) },
      u0: 0,
      v0: 0,
      size: 1
    }
    expect(sampleHeight(source, 0, 0)).toBe(10)
    expect(sampleHeight(source, 1, 1)).toBe(40)
    expect(sampleHeight(source, 0.5, 0.5)).toBeCloseTo(25, 6)
  })

  it('treats NaN (missing data / sea) as sea level', () => {
    const source: HeightSource = {
      grid: { size: 2, heights: new Float32Array([NaN, 20, 10, NaN]) },
      u0: 0,
      v0: 0,
      size: 1
    }
    expect(sampleHeight(source, 0, 0)).toBe(0)
    expect(sampleHeight(source, 0.5, 0.5)).toBeCloseTo((0 + 20 + 10 + 0) / 4, 6)
  })

  it('respects a window into a larger grid', () => {
    // 4x4 grid where the bottom-right 2x2 is [100, 200, 300, 400]
    const heights = new Float32Array([
      0, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 100, 200,
      0, 0, 300, 400
    ])
    const source: HeightSource = { grid: { size: 4, heights }, u0: 0.5, v0: 0.5, size: 0.5 }
    // The window covers the lower-right quadrant; these coordinates land on the cell centres.
    expect(sampleHeight(source, 0.25, 0.25)).toBe(100)
    expect(sampleHeight(source, 0.75, 0.75)).toBe(400)
    expect(sampleHeight(source, 0.5, 0.5)).toBeCloseTo(250, 6)
  })
})

describe('buildTileGeometry', () => {
  it('builds a tile mesh with expected structure and bounds', () => {
    const frame = createLocalFrame(139.02, 35.23, 0)
    const heights: HeightSource = { grid: null, u0: 0, v0: 0, size: 1 }
    const tile = buildTileGeometry({ z: 10, x: 906, y: 404 }, frame, heights)

    const cols = SEGMENTS + 1
    const surfaceCount = cols * cols
    const perimeter = cols * 4 - 4
    const vertexCount = surfaceCount + perimeter

    const position = tile.geometry.getAttribute('position') as BufferAttribute
    const uv = tile.geometry.getAttribute('uv') as BufferAttribute
    const normal = tile.geometry.getAttribute('normal') as BufferAttribute
    const index = tile.geometry.getIndex()

    expect(position.count).toBe(vertexCount)
    expect(uv.count).toBe(vertexCount)
    expect(normal.count).toBe(vertexCount)
    expect(index?.count).toBe(SEGMENTS * SEGMENTS * 6 + perimeter * 6)

    // Tile is near the local origin (Hakone area), so the local-frame center is within ~100 km.
    expect(tile.center.length()).toBeGreaterThan(1_000)
    expect(tile.center.length()).toBeLessThan(100_000)
    expect(tile.radius).toBeGreaterThan(0)
    expect(tile.geometry.boundingSphere?.radius).toBeCloseTo(tile.radius, 6)

    // The skirt hangs below the surface; its vertices are the last ones.
    let minSkirtY = Infinity
    for (let i = surfaceCount; i < vertexCount; i++) minSkirtY = Math.min(minSkirtY, position.getY(i))
    let minSurfaceY = Infinity
    for (let i = 0; i < surfaceCount; i++) minSurfaceY = Math.min(minSurfaceY, position.getY(i))
    expect(minSkirtY).toBeLessThan(minSurfaceY)
  })
})
