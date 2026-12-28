import { describe, expect, it } from 'vitest';
import { INTRO, Motion, type Target } from '../../src/lib/gp/motion';

const rest: Target = { phase: 0, preview: null, still: false };
const FRAME = 1000 / 60;

/** Steps until settled, and returns how long that took. */
function run(motion: Motion, target: Target, frame = FRAME, start = 5000) {
  let now = start;
  while (!motion.step(now, target)) {
    now += frame;
    if (now - start > 10 * INTRO) throw new Error('never settles');
  }
  return now - start;
}

describe('motion', () => {
  it('plays the intro in three seconds from the first visible frame', () => {
    const motion = new Motion(0, { intro: true });
    motion.step(5000, rest);
    expect(motion.progress).toBe(0);
    motion.step(5000 + INTRO / 2, rest);
    expect(motion.progress).toBeCloseTo(0.5);
    motion.step(5000 + INTRO, rest);
    expect(motion.progress).toBe(1);
  });

  it('eases towards the scroll position and then rests exactly there', () => {
    const motion = new Motion(0, { intro: false });
    motion.step(0, { ...rest, phase: 1 });
    expect(motion.phase).toBeCloseTo(0.16);
    run(motion, { ...rest, phase: 1 });
    expect(motion.phase).toBeCloseTo(1, 12);
  });

  it('takes as long on a 120 Hz screen, or a slow one, as on a 60 Hz one', () => {
    const time = (frame: number) => run(new Motion(0, { intro: false }), { ...rest, phase: 1 }, frame);
    expect(Math.abs(time(1000 / 120) - time(FRAME))).toBeLessThan(40);
    expect(Math.abs(time(1000 / 20) - time(FRAME))).toBeLessThan(80);
  });

  it('does not jump after a pause', () => {
    const motion = new Motion(0, { intro: false });
    motion.step(0, { ...rest, phase: 1 });
    motion.step(60_000, { ...rest, phase: 1 });
    expect(motion.phase).toBeLessThan(0.8);
  });

  it('fades a preview in where the pointer is, and out where it was', () => {
    const motion = new Motion(0, { intro: false });
    run(motion, { ...rest, preview: { x: 2028, y: 1 } });
    expect(motion.preview).toMatchObject({ x: 2028, y: 1 });
    expect(motion.preview.strength).toBeCloseTo(1, 12);
    motion.step(0, rest);
    expect(motion.preview).toMatchObject({ x: 2028, y: 1 });
    expect(motion.preview.strength).toBeCloseTo(0.84);
    run(motion, rest);
    expect(motion.preview.strength).toBe(0);
  });

  it('goes straight to the end with reduced motion', () => {
    const motion = new Motion(0, { intro: true });
    expect(motion.step(0, { phase: 2, preview: null, still: true })).toBe(true);
    expect(motion).toMatchObject({ progress: 1, phase: 2 });
  });
});
