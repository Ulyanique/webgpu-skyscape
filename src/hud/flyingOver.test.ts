import { describe, expect, it } from 'vitest'

import { buildPlaces } from './flyingOver'

const square = (name: string, west: number, south: number, east: number, north: number) => ({
  name,
  rings: [[west, south, east, south, east, north, west, north, west, south]]
})

describe('buildPlaces', () => {
  it('returns the municipality name for a point inside its boundary', () => {
    const places = buildPlaces([square('Susono, Shizuoka', 138.9, 35.1, 139.0, 35.2)])
    expect(places.lineAt(138.95, 35.15)).toBe('FLYING OVER Susono, Shizuoka')
  })

  it('returns the sea for a point near the course but outside municipalities', () => {
    const places = buildPlaces([square('Susono, Shizuoka', 138.9, 35.1, 139.0, 35.2)])
    // Near the Hakone origin (139.02, 35.23), not inside the square.
    expect(places.lineAt(139.02, 35.23)).toBe('FLYING OVER THE SEA')
  })

  it('returns null for a point outside the covered area', () => {
    const places = buildPlaces([square('Susono, Shizuoka', 138.9, 35.1, 139.0, 35.2)])
    expect(places.lineAt(140.5, 36.5)).toBeNull()
  })

  it('uses the bounding box as a cheap reject (inside box but outside polygon)', () => {
    // L-shaped concavity: the box includes the missing top-right corner, but the polygon does not.
    const places = buildPlaces([
      {
        name: 'L Town',
        rings: [[
          138.9, 35.1,
          139.0, 35.1,
          139.0, 35.15,
          138.95, 35.15,
          138.95, 35.2,
          138.9, 35.2,
          138.9, 35.1
        ]]
      }
    ])
    expect(places.lineAt(138.92, 35.12)).toBe('FLYING OVER L Town')
    // Inside the bounding box but in the missing corner: should not match the municipality.
    expect(places.lineAt(138.98, 35.18)).toBe('FLYING OVER THE SEA')
  })

  it('treats rings with even-odd rule (a hole cancels the outer area)', () => {
    const places = buildPlaces([
      {
        name: 'Donut City',
        rings: [
          // outer
          [138.9, 35.1, 139.1, 35.1, 139.1, 35.3, 138.9, 35.3, 138.9, 35.1],
          // hole in the middle
          [138.98, 35.18, 139.02, 35.18, 139.02, 35.22, 138.98, 35.22, 138.98, 35.18]
        ]
      }
    ])
    expect(places.lineAt(138.92, 35.12)).toBe('FLYING OVER Donut City')
    // Inside the hole: even-odd means outside the place.
    expect(places.lineAt(139.0, 35.2)).toBe('FLYING OVER THE SEA')
  })
})
