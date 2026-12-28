import { cholesky, choleskySolve, lowerTimes } from './linalg';
import { normal } from './random';

export interface Observation {
  x: number;
  y: number;
  /** Noise variance. Large means "barely seen", small means "pinned down". */
  noise: number;
}

export interface GpOptions {
  /** Start, step and length of the regular grid everything is evaluated on. */
  grid: { start: number; step: number; size: number };
  kernel: { variance: number; lengthscale: number };
  /** Prior mean, m(x) = intercept + slope · (x − origin). */
  trend: { origin: number; intercept: number; slope: number };
  samples: number;
  seed: number;
}

export interface Posterior {
  mean: Float64Array;
  sd: Float64Array;
  samples: Float64Array[];
  /** log p(y | X), the log marginal likelihood. */
  logMl: number;
}

/** Keeps the grid covariance numerically positive definite. */
const JITTER = 1e-6;

/**
 * Gaussian process regression on a fixed grid.
 *
 * Two facts make it cheap enough to run on every scroll frame:
 *
 * 1. If a and b are independent draws from a GP prior, a·cos θ + b·sin θ is a draw
 *    from the same prior for every θ. Moving θ slides through valid samples.
 * 2. Matheron's rule turns a prior draw into a posterior draw with one small solve:
 *    f + K(·, X) (K(X, X) + Σ)⁻¹ (y − f(X) − ε). No large factorisation per frame.
 */
export class GaussianProcess {
  readonly xs: Float64Array;
  private readonly factor: Float64Array;
  private pairs: { a: Float64Array; b: Float64Array; ea: Float64Array; eb: Float64Array }[] = [];

  constructor(readonly options: GpOptions) {
    const { start, step, size } = options.grid;
    this.xs = Float64Array.from({ length: size }, (_, i) => start + i * step);
    const k = new Float64Array(size * size);
    for (let i = 0; i < size; i++)
      for (let j = 0; j < size; j++)
        k[i * size + j] = this.kernel(this.xs[i]!, this.xs[j]!) + (i === j ? JITTER : 0);
    this.factor = cholesky(k, size);
    this.reseed(options.seed);
  }

  kernel(a: number, b: number): number {
    const { variance, lengthscale } = this.options.kernel;
    const d = (a - b) / lengthscale;
    return variance * Math.exp(-0.5 * d * d);
  }

  priorMean(x: number): number {
    const { origin, intercept, slope } = this.options.trend;
    return intercept + slope * (x - origin);
  }

  /** Index of the grid point nearest to x. */
  snap(x: number): number {
    const { start, step, size } = this.options.grid;
    return Math.min(size - 1, Math.max(0, Math.round((x - start) / step)));
  }

  /** Draws a fresh set of prior functions. */
  reseed(seed: number): void {
    const n = this.xs.length;
    const next = normal(seed);
    const draw = () => Float64Array.from({ length: n }, next);
    this.pairs = Array.from({ length: this.options.samples }, () => ({
      a: lowerTimes(this.factor, n, draw()),
      b: lowerTimes(this.factor, n, draw()),
      ea: draw(),
      eb: draw(),
    }));
  }

  posterior(observations: readonly Observation[], phase = 0): Posterior {
    const n = this.xs.length;
    const m = observations.length;
    const at = observations.map((o) => this.snap(o.x));
    const mean = Float64Array.from(this.xs, (x) => this.priorMean(x));
    const sd = new Float64Array(n).fill(Math.sqrt(this.options.kernel.variance));
    const curves = this.pairs.map(({ a, b, ea, eb }, s) => {
      // Slightly different speeds, so the samples do not move in lockstep.
      const theta = phase * (1 + 0.13 * s);
      const c = Math.cos(theta);
      const d = Math.sin(theta);
      return {
        f: Float64Array.from(a, (v, i) => v * c + b[i]! * d),
        e: at.map((g) => ea[g]! * c + eb[g]! * d),
      };
    });

    let logMl = 0;
    if (m > 0) {
      const kxx = new Float64Array(m * m);
      for (let i = 0; i < m; i++)
        for (let j = 0; j < m; j++)
          kxx[i * m + j] =
            this.kernel(this.xs[at[i]!]!, this.xs[at[j]!]!) + (i === j ? observations[i]!.noise + JITTER : 0);
      const l = cholesky(kxx, m);
      const residual = observations.map((o, i) => o.y - mean[at[i]!]!);
      const alpha = choleskySolve(l, m, residual);

      logMl = -0.5 * m * Math.log(2 * Math.PI);
      for (let i = 0; i < m; i++) logMl -= 0.5 * residual[i]! * alpha[i]! + Math.log(l[i * m + i]!);

      const weights = curves.map(({ f, e }) =>
        choleskySolve(l, m, residual.map((r, i) => r - f[at[i]!]! - Math.sqrt(observations[i]!.noise) * e[i]!)),
      );
      const row = new Float64Array(m);
      for (let g = 0; g < n; g++) {
        for (let i = 0; i < m; i++) row[i] = this.kernel(this.xs[g]!, this.xs[at[i]!]!);
        const v = choleskySolve(l, m, row);
        let shift = 0;
        let explained = 0;
        for (let i = 0; i < m; i++) {
          shift += row[i]! * alpha[i]!;
          explained += row[i]! * v[i]!;
        }
        mean[g]! += shift;
        sd[g] = Math.sqrt(Math.max(0, this.options.kernel.variance - explained));
        curves.forEach(({ f }, s) => {
          for (let i = 0; i < m; i++) f[g]! += row[i]! * weights[s]![i]!;
        });
      }
    }

    const samples = curves.map(({ f }) => f.map((v, i) => v + this.priorMean(this.xs[i]!)));
    return { mean, sd, samples, logMl };
  }
}
