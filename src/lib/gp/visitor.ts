import type { Point } from './figure';
import type { Observation } from './gp';
import { fadingNoise } from './noise';

/** Points added by a visitor. The past is already observed, so they only count after today. */

/** Points closer than this, in years, would fight each other: the newer one wins. */
export const MIN_GAP = 0.5;
const VISITOR_NOISE = 0.01;

export const isClose = (a: Point, b: Point) => Math.abs(a.x - b.x) < MIN_GAP;

/** Adds a point. `strength` in [0, 1] fades a preview in and out. */
export function place(own: readonly Observation[], point: Point, today: number, strength = 1): Observation[] {
  if (point.x <= today || strength <= 0) return [...own];
  const kept = strength > 0.5 ? own.filter((o) => !isClose(o, point)) : own;
  return [...kept, { x: point.x, y: point.y, noise: fadingNoise(VISITOR_NOISE, strength) }];
}
