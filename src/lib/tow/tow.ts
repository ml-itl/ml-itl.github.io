/** The race down the page, from positions on it. No DOM. */

/** A lap behind the start line, one sector per section, and a pit stop. */
export type Stage = 'formation' | 'start' | 'sector' | 'pit';

/** Stage of section i of a race over `count` sections. */
export function stageOf(i: number, count: number): Stage {
  if (i === 0) return 'formation';
  if (i === count - 1) return 'pit';
  return i === 1 ? 'start' : 'sector';
}

export interface Title {
  /** Natural top of the title. */
  top: number;
  height: number;
  /** Lowest top it may reach: the end of its section. */
  limit: number;
}

export interface Tow {
  /** Rope between a title and the car. */
  rope: number;
  /** Length of the car. */
  length: number;
}

export type TitleState = 'ahead' | 'hooked' | 'done';

/** Top of the car when it has just picked up a title. */
export const hook = (title: Title, tow: Tow) => title.top + title.height + tow.rope;

/** State of a title when the top of the car is at `car`. */
export function stateOf(car: number, title: Title, tow: Tow): TitleState {
  const pull = car - hook(title, tow);
  if (pull < 0) return 'ahead';
  return pull <= Math.max(0, title.limit - title.top) ? 'hooked' : 'done';
}
