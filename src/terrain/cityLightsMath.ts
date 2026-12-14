/** Population density (people per km²) at which the lights are as given; denser is brighter. */
export const REFERENCE_DENSITY = 5000

/** How much brighter a town's lights are for its population density. */
export function densityFactor(density: number): number {
  return Math.min(Math.max(density / REFERENCE_DENSITY, 0.6), 2)
}

/** On as the sun sets: from 1° to 6° below the horizon. */
export function cityLightsOnForSunAltitude(degrees: number): number {
  const x = Math.min(Math.max((-1 - degrees) / 5, 0), 1)
  return x * x * (3 - 2 * x)
}

/** A number from 0 to 1 that stays the same for a position. */
export function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
