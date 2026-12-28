import type { Point } from './figure';
import type { Observation } from './gp';
import { fadingNoise } from './noise';

/** The intro: past observations arrive one by one, as progress goes from 0 to 1. */

/** Noise variance of a point once it has arrived. */
const PINNED = 1e-4;
/** Share of its slot a point takes to settle; the next one starts right after. */
const SETTLE = 0.9;

/** How far along point i is: 0 is unseen, 1 is pinned. */
export function reveal(progress: number, i: number, count: number): number {
  const t = Math.min(1, Math.max(0, (progress * (count - 1 + SETTLE) - i) / SETTLE));
  return t * t * (3 - 2 * t);
}

/** The points seen so far, as observations. */
export function observe(points: readonly Point[], progress = 1): Observation[] {
  return points.flatMap(({ x, y }, i) => {
    const strength = reveal(progress, i, points.length);
    return strength > 0 ? [{ x, y, noise: fadingNoise(PINNED, strength) }] : [];
  });
}
