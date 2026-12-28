import { site } from './site';

/**
 * Sections of the home page, in order. This list drives the page, the menu, the terminal and
 * the sector dots. Each id needs a component in src/pages/index.astro.
 */
export const sections = [
  { id: 'name', label: 'name', title: site.handle },
  { id: 'skill', label: 'SKILL.md', title: 'SKILL.md' },
  { id: 'path', label: 'path', title: 'path' },
  { id: 'writing', label: 'writing', title: 'writing' },
  { id: 'events', label: 'events', title: 'events' },
  { id: 'contact', label: 'contact', title: 'contact' },
] as const;

export type Section = (typeof sections)[number];
export type SectionId = Section['id'];
