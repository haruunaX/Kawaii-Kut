import confetti from 'canvas-confetti'
import { HEART_PATH, PALETTE, STAR_PATH } from './shapes'
import { prefersMotion } from './useMotionOK'

const COLORS = [PALETTE.pink, PALETTE.pinkDeep, PALETTE.lavender, PALETTE.mint, PALETTE.sky, PALETTE.butter, PALETTE.peach]

let shapes: confetti.Shape[] | null = null

function getShapes(): confetti.Shape[] {
  if (shapes) return shapes
  try {
    shapes = [confetti.shapeFromPath({ path: HEART_PATH }), confetti.shapeFromPath({ path: STAR_PATH })]
  } catch {
    shapes = ['circle', 'square']
  }
  return shapes
}

/**
 * A happy burst of heart and star confetti in the Kawaii Kut palette.
 * `origin` is in viewport fractions (0–1), like canvas-confetti. No-op for reduced motion.
 */
export function celebrate(origin: { x: number; y: number } = { x: 0.5, y: 0.4 }): void {
  if (typeof window === 'undefined' || !prefersMotion()) return
  try {
    const base = { origin, colors: COLORS, shapes: getShapes(), disableForReducedMotion: true, zIndex: 9999 }
    void confetti({ ...base, particleCount: 46, spread: 78, startVelocity: 38, scalar: 1.6, ticks: 220, gravity: 0.9 })
    void confetti({ ...base, particleCount: 22, spread: 120, startVelocity: 26, scalar: 0.9, ticks: 180, gravity: 0.7, drift: 0.2 })
    void confetti({ ...base, shapes: ['circle'], particleCount: 18, spread: 100, startVelocity: 30, scalar: 0.6, ticks: 160 })
  } catch {
    // confetti is pure decoration; never let it break the app
  }
}
