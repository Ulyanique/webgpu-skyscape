// Loading progress stages for the startup sequence (src/main.ts). Values are monotonic 0..1.
export const LOADING_PROGRESS = {
  webgpu: 0.05,
  clouds: 0.15,
  hud: 0.2,
  path: 0.25,
  shaders: 0.4,
  terrain: 0.9
} as const

/** Progress share [0..1) for terrain tile readiness (asymptotic, never reaches 1). */
export function terrainTileShare(readyTiles: number): number {
  return 1 - Math.exp(-Math.max(0, readyTiles) / 60)
}

/** Overall loading progress while terrain tiles are streaming in. */
export function terrainLoadingProgress(readyTiles: number): number {
  const share = terrainTileShare(readyTiles)
  return LOADING_PROGRESS.shaders + (LOADING_PROGRESS.terrain - LOADING_PROGRESS.shaders) * share
}

/** Overall loading progress during warmup frames after terrain is ready. */
export function warmupLoadingProgress(warmupFrames: number, totalWarmupFrames: number): number {
  if (totalWarmupFrames <= 0) return 1
  const ratio = Math.min(Math.max(warmupFrames / totalWarmupFrames, 0), 1)
  return LOADING_PROGRESS.terrain + (1 - LOADING_PROGRESS.terrain) * ratio
}
