import { describe, expect, it } from 'vitest';
import { figures } from '../../src/data/figures';
import { observe, reveal } from '../../src/lib/gp/intro';

describe('intro', () => {
  const { points } = figures.hero;

  it('starts with no data and ends with all of it', () => {
    expect(observe(points, 0)).toHaveLength(0);
    expect(observe(points)).toHaveLength(points.length);
    points.forEach((_, i) => expect(reveal(1, i, points.length)).toBe(1));
  });

  it('reveals points in order', () => {
    const counts = Array.from({ length: 21 }, (_, i) => observe(points, i / 20).length);
    expect(counts).toEqual(counts.toSorted((a, b) => a - b));
  });

  it('pins a point down gradually', () => {
    const noise = [0.05, 0.1, 0.15, 1].map((progress) => observe(points, progress)[0]!.noise);
    expect(noise).toEqual(noise.toSorted((a, b) => b - a));
    expect(noise.at(-1)).toBeCloseTo(1e-4, 10);
  });
});
