import type { Posterior } from './gp';

/** From a posterior to SVG paths. */

/** The figure is drawn in a fixed viewBox and stretched by CSS; strokes do not scale. */
export const VIEW = { width: 1000, height: 500 } as const;

export interface Point {
  x: number;
  y: number;
}

export type Range = readonly [low: number, high: number];

/** The part of the plane that the figure shows. */
export interface Frame {
  x: Range;
  y: Range;
}

export const toPercent = (value: number, [low, high]: Range) => ((value - low) / (high - low)) * 100;

export function figurePaths(xs: Float64Array, { mean, sd, samples }: Posterior, frame: Frame) {
  const px = (x: number) => ((toPercent(x, frame.x) / 100) * VIEW.width).toFixed(1);
  const py = (y: number) => ((1 - toPercent(y, frame.y) / 100) * VIEW.height).toFixed(1);
  const vertices = (y: (i: number) => number) => Array.from(xs, (x, i) => `${px(x)} ${py(y(i))}`);
  const line = (ys: Float64Array) => `M${vertices((i) => ys[i]!).join('L')}`;
  const upper = vertices((i) => mean[i]! + 2 * sd[i]!);
  const lower = vertices((i) => mean[i]! - 2 * sd[i]!).reverse();
  return { mean: line(mean), band: `M${[...upper, ...lower].join('L')}Z`, samples: samples.map(line) };
}

/** Multiples of `step` along the x axis, leaving out one too close to the left edge to label. */
export function axisTicks({ x: [low, high] }: Frame, step: number): number[] {
  const first = Math.ceil((low + 0.5) / step) * step;
  return Array.from({ length: Math.ceil((high - first) / step) }, (_, i) => first + i * step);
}
