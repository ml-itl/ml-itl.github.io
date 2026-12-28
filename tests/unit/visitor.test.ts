import { describe, expect, it } from 'vitest';
import { figures } from '../../src/data/figures';
import { GaussianProcess } from '../../src/lib/gp/gp';
import { observe } from '../../src/lib/gp/intro';
import { MIN_GAP, place } from '../../src/lib/gp/visitor';

const today = 2026.9;

describe('visitor points', () => {
  it('ignores the past', () => expect(place([], { x: 2020, y: 1 }, today)).toEqual([]));
  it('keeps points beyond today', () =>
    expect(place([], { x: 2028, y: 1 }, today)).toMatchObject([{ x: 2028, y: 1 }]));

  it('replaces a neighbour instead of contradicting it', () => {
    const own = place([], { x: 2028, y: 1 }, today);
    expect(place(own, { x: 2028 + MIN_GAP / 2, y: 4 }, today)).toMatchObject([{ y: 4 }]);
    expect(place(own, { x: 2028 + MIN_GAP * 2, y: 4 }, today)).toHaveLength(2);
  });

  it('fades a preview in: more strength, tighter curve', () => {
    const { gp: options, points } = figures.hero;
    const gp = new GaussianProcess(options);
    const g = gp.snap(2028.5);
    const at = (strength: number) =>
      gp.posterior([...observe(points), ...place([], { x: 2028.5, y: 1 }, today, strength)]);
    const sds = [0, 0.3, 0.6, 1].map((strength) => at(strength).sd[g]!);
    expect(sds).toEqual(sds.toSorted((a, b) => b - a));
    expect(at(1).mean[g]!).toBeCloseTo(1, 0);
  });
});
