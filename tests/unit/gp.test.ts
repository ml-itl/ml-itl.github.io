import { describe, expect, it } from 'vitest';
import { GaussianProcess, type GpOptions } from '../../src/lib/gp/gp';

const options: GpOptions = {
  grid: { start: 0, step: 0.25, size: 41 },
  kernel: { variance: 0.8, lengthscale: 1.2 },
  trend: { origin: 0, intercept: 0.5, slope: 0.1 },
  samples: 4000,
  seed: 1,
};
const data = [
  { x: 2, y: 1.4, noise: 0.05 },
  { x: 5, y: -0.3, noise: 0.05 },
];

describe('GaussianProcess', () => {
  const gp = new GaussianProcess(options);

  it('returns the prior when there is no data', () => {
    const p = gp.posterior([]);
    expect(p.mean[8]).toBeCloseTo(0.5 + 0.1 * 2);
    expect(p.sd[8]).toBeCloseTo(Math.sqrt(0.8));
    expect(p.logMl).toBe(0);
  });

  it('matches the closed form for a single observation', () => {
    const p = gp.posterior([data[0]!]);
    const gain = 0.8 / (0.8 + 0.05 + 1e-6);
    expect(p.mean[8]).toBeCloseTo(0.7 + gain * 0.7, 6);
    expect(p.sd[8]).toBeCloseTo(Math.sqrt(0.8 - gain * 0.8), 6);
    expect(p.logMl).toBeCloseTo(-0.5 * (0.49 / 0.85) - 0.5 * Math.log(0.85) - 0.5 * Math.log(2 * Math.PI), 5);
  });

  // The claim the home page makes: whatever the scroll position, these are posterior samples.
  it.each([0, 0.9, 4.2])('draws samples with the posterior mean and spread at phase %f', (phase) => {
    const p = gp.posterior(data, phase);
    for (const g of [0, 8, 14, 20, 40]) {
      const values = p.samples.map((s) => s[g]!);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
      expect(Math.abs(mean - p.mean[g]!)).toBeLessThan(0.06);
      expect(Math.abs(sd - p.sd[g]!)).toBeLessThan(0.05);
    }
  });

  it('moves smoothly with the phase', () => {
    const [a, b, c] = [0, 0.01, 1].map((t) => gp.posterior(data, t).samples[0]!);
    const gap = (u: Float64Array, v: Float64Array) => Math.max(...u.map((x, i) => Math.abs(x - v[i]!)));
    expect(gap(a!, b!)).toBeLessThan(0.06);
    expect(gap(a!, c!)).toBeGreaterThan(0.1);
  });

  it('is reproducible for a seed', () => {
    const small = { ...options, samples: 2 };
    expect(new GaussianProcess(small).posterior(data, 1)).toEqual(new GaussianProcess(small).posterior(data, 1));
  });
});
