import { describe, expect, it } from 'vitest';
import { cholesky, choleskySolve } from '../../src/lib/gp/linalg';

describe('linear algebra', () => {
  it('solves a symmetric positive definite system', () => {
    const a = Float64Array.from([4, 2, 0.6, 2, 5, 1, 0.6, 1, 3]);
    const x = choleskySolve(cholesky(a, 3), 3, [1, 2, 3]);
    [1, 2, 3].forEach((b, i) =>
      expect(a[i * 3]! * x[0]! + a[i * 3 + 1]! * x[1]! + a[i * 3 + 2]! * x[2]!).toBeCloseTo(b, 10),
    );
  });
  it('rejects a matrix that is not positive definite', () => {
    expect(() => cholesky(Float64Array.from([1, 2, 2, 1]), 2)).toThrow(/positive definite/);
  });
});
