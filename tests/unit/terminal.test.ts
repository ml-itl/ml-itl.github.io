import { describe, expect, it } from 'vitest';
import { sections } from '../../src/config/sections';
import { site } from '../../src/config/site';
import { run } from '../../src/lib/terminal/run';

const ctx = { ...site, sections, range: { x: [2026.9, 2030], y: [-1.5, 5.2] } } as const;

describe('terminal', () => {
  it('documents every command', () => expect(run('help', ctx).lines.length).toBeGreaterThan(5));
  it('ignores case, spaces and slashes', () =>
    expect(run('  CD  /Path/ ', ctx).action).toEqual({ type: 'goto', section: 'path' }));
  it.each(['cd skill', 'cd SKILL.md', 'cat SKILL.md'])('finds the skill file with "%s"', (line) =>
    expect(run(line, ctx).action).toEqual({ type: 'goto', section: 'skill' }));
  it('lists the sections as the menu shows them', () =>
    expect(run('ls', ctx).lines).toEqual(['name  SKILL.md  path  writing  events  contact']));
  it('refuses unknown sections', () => expect(run('cd nowhere', ctx).action).toBeUndefined());
  it('adds an observation', () =>
    expect(run('observe 2028 1.5', ctx).action).toEqual({ type: 'observe', x: 2028, y: 1.5 }));
  it.each(['observe', 'observe 2028', 'observe 2094 0', 'observe 2028 99', 'observe a b'])('rejects "%s"', (line) => {
    const reply = run(line, ctx);
    expect(reply.action).toBeUndefined();
    expect(reply.lines[0]).toMatch(/^usage/);
  });
  it('does not rewrite the past', () => {
    const reply = run('observe 2019 3', ctx);
    expect(reply.action).toBeUndefined();
    expect(reply.lines[0]).toMatch(/past/);
  });
  it('opens links', () => expect(run('open github', ctx).action).toEqual({ type: 'open', url: site.links.GitHub }));
  it('handles nonsense', () => expect(run('frobnicate', ctx).lines[0]).toMatch(/command not found/));
});
