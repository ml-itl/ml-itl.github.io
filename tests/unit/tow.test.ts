import { describe, expect, it } from 'vitest';
import { hook, stageOf, stateOf } from '../../src/lib/tow/tow';

const tow = { rope: 30, length: 90 };
const title = { top: 100, height: 40, limit: 500 };

describe('towing', () => {
  const at = hook(title, tow);
  it('hooks a title when the rope is tight', () => {
    expect(at).toBe(170);
    expect(stateOf(at - 1, title, tow)).toBe('ahead');
    expect(stateOf(at, title, tow)).toBe('hooked');
  });
  it('drops it at the end of the section', () => {
    expect(stateOf(at + 400, title, tow)).toBe('hooked');
    expect(stateOf(at + 401, title, tow)).toBe('done');
  });
  it('copes with a title taller than its section', () => expect(stateOf(at + 1, { ...title, limit: 60 }, tow)).toBe('done'));
});

describe('stages', () => {
  it('runs from a formation lap to the pit', () =>
    expect([0, 1, 2, 3, 4].map((i) => stageOf(i, 5))).toEqual(['formation', 'start', 'sector', 'sector', 'pit']));
});
