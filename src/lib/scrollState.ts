// Shared scroll progress for the hero timeline (0 → 1).
// Written by GSAP ScrollTrigger, read every frame inside the R3F loop —
// kept as a plain mutable object so no React re-renders happen per scroll tick.
export const scrollState = {
  progress: 0,
  smooth: 0, // frame-damped copy, updated inside useFrame
}

/** Exponential damp toward a target — framerate independent. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

/** Map progress into a 0→1 eased reveal inside [from, to]. */
export function reveal(p: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)))
  return t * t * (3 - 2 * t) // smoothstep
}
