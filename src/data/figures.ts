import type { Frame, Point } from '../lib/gp/figure';
import type { GpOptions } from '../lib/gp/gp';
import { career } from './career';

export interface Figure {
  gp: GpOptions;
  frame: Frame;
  points: (Point & { label?: string })[];
}

/** The career so far, and what may come next. */
const hero: Figure = {
  gp: {
    grid: { start: 2013, step: 0.1, size: 171 },
    kernel: { variance: 0.3, lengthscale: 1.5 },
    trend: { origin: 2013.7, intercept: 0, slope: 0.24 },
    samples: 7,
    seed: 94,
  },
  frame: { x: [2013, 2030], y: [-1.5, 6.2] },
  points: career.flatMap((step) => step.point ?? []),
};

/** Beyond the last observation: the footer figure. */
const extrapolation: Figure = {
  gp: {
    grid: { start: 0, step: 0.1, size: 121 },
    kernel: { variance: 0.5, lengthscale: 1.7 },
    trend: { origin: 0, intercept: 0, slope: 0 },
    samples: 9,
    seed: 27,
  },
  frame: { x: [0, 12], y: [-2.1, 2.1] },
  points: [
    { x: 0, y: 0.1 },
    { x: 0.8, y: -0.15 },
    { x: 1.6, y: 0.05 },
  ],
};

export const figures = { hero, extrapolation };
export type FigureName = keyof typeof figures;
