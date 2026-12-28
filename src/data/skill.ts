import { site } from '../config/site';

/** The front matter of SKILL.md. The last field is a real one: it stops agents from calling a skill on their own. */
export const skill = {
  name: site.handle,
  description: 'Use when a model says it is 100% sure.',
  'disable-model-invocation': 'true',
};
/** Shown as a comment after the last field. */
export const note = '# humans only';
