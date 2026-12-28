import type { Point } from './figure';

/** Duration of the intro, in milliseconds. */
export const INTRO = 3000;

/** Share of the remaining distance covered in one 60 Hz frame. */
const EASE = 0.16;
const FRAME = 1000 / 60;
/** After a pause, such as a hidden tab, pick up where the motion was instead of jumping. */
const LONGEST_STEP = 100;

/** Differences too small to see. */
const PHASE_TOLERANCE = 0.002;
const STRENGTH_TOLERANCE = 0.01;

export interface Target {
  phase: number;
  /** Where a visitor would add a point, if anywhere. */
  preview: Point | null;
  /** Reduced motion: go straight to the end. */
  still: boolean;
}

/** What moves in the figure, advanced once per frame towards a target. */
export class Motion {
  /** Intro progress: 0 is the bare prior, 1 has every observation. */
  progress: number;
  /** The last previewed point, and how strongly it counts. */
  preview = { x: 0, y: 0, strength: 0 };
  private introStart: number | null = null;
  private last: number | null = null;

  constructor(
    public phase: number,
    { intro }: { intro: boolean },
  ) {
    this.progress = intro ? 0 : 1;
  }

  /** Moves on to time `now`, in milliseconds. Returns true once there is nothing left to move. */
  step(now: number, { phase, preview, still }: Target): boolean {
    if (still) this.progress = 1;
    if (this.progress < 1) {
      // The clock starts at the first visible frame, so a background tab does not miss the intro.
      this.introStart ??= now;
      this.progress = Math.min(1, (now - this.introStart) / INTRO);
    }

    const strength = preview ? 1 : 0;
    const settled =
      still ||
      (this.progress === 1 &&
        Math.abs(phase - this.phase) < PHASE_TOLERANCE &&
        Math.abs(strength - this.preview.strength) < STRENGTH_TOLERANCE);

    // Depends on time, not on frames, so it looks the same on slow and on 120 Hz screens.
    const elapsed = this.last === null ? FRAME : Math.min(LONGEST_STEP, now - this.last);
    const ease = settled ? 1 : 1 - (1 - EASE) ** (elapsed / FRAME);
    this.last = settled ? null : now;

    this.phase += (phase - this.phase) * ease;
    this.preview = { ...this.preview, ...preview, strength: this.preview.strength + (strength - this.preview.strength) * ease };
    return settled;
  }
}
