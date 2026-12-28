import { describe, expect, it } from 'vitest';
import { figures } from '../../src/data/figures';
import { axisTicks, figurePaths } from '../../src/lib/gp/figure';
import { GaussianProcess } from '../../src/lib/gp/gp';
import { observe } from '../../src/lib/gp/intro';

describe.each(Object.entries(figures))('figure "%s"', (_, { gp: options, frame, points }) => {
  const gp = new GaussianProcess(options);

  it('has every point on the grid and inside the frame', () => {
    for (const { x, y } of points) {
      expect(gp.xs[gp.snap(x)]).toBeCloseTo(x, 6);
      expect(y).toBeGreaterThan(frame.y[0]);
      expect(y).toBeLessThan(frame.y[1]);
    }
  });

  it('draws valid paths', () => {
    const paths = figurePaths(gp.xs, gp.posterior(observe(points)), frame);
    expect(paths.samples).toHaveLength(options.samples);
    expect(JSON.stringify(paths)).not.toMatch(/NaN|Infinity/);
  });
});

it('labels the axis every other year, inside the frame', () =>
  expect(axisTicks(figures.hero.frame, 2)).toEqual([2014, 2016, 2018, 2020, 2022, 2024, 2026, 2028]));
