/** The joke behind the handle: an agent asks for approval, and the visitor decides. */
export const request = {
  call: 'remove_error_bars(figure="hero")',
  reason: 'The plot would look more confident.',
};

export const waiting = 'Paused. Waiting for a human.';

export const decisions = {
  approve: 'Blocked. This one needs an ML, and you are only an H.',
  edit: 'Changed to explain_error_bars(). Good edit: a wide band means the model knows what it does not know.',
  reject: 'Rejected. The error bars stay. You would make a fine ML.',
} as const;
export type Decision = keyof typeof decisions;
