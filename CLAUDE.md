# ml-itl

Personal site of Michele Liverani. Chosen handle everywhere, GitHub included: **ml-itl** (ML in the loop).
Read README.md for the architecture and where things live.

## Design

- Mean is black, variance and samples are red (`--red`). Do not add a second accent. One exception, asked for by the
  owner: `--purple`, only for the sector dots.
- Samples must stay true posterior samples; never fake the motion.
- Visitors may add points after today only.
- Use tokens from `src/styles/tokens.css`, never raw colors or type sizes. Use only the three breakpoints listed there.
- The design rules are in `src/internal/design.astro` (`/design` in `npm run dev`). Read them before visual work and
  keep them in step. The page is internal: never link it or build it into the public site.
- Scrolling must stay smooth: the car and titles move by CSS `position: sticky`, never from a scroll handler.
- The car and the titles it tows stay in their lane, never over text, and the car stays on screen (tested).
- No pixel art. New drawings follow the figure: flat red, ink lines, rings.

## Content and privacy

- Never invent projects, posts or claims about the owner's work.
- The "SKILL.md" section lists skills in general terms. Employer projects, data, scale, budgets and in-house tools are
  confidential: keep them out of the site and the repository.
- The "name" section explains the handle with generic code. Do not name any agent framework there.
- No email address anywhere on the site or in the repository, commits included: they use the GitHub no-reply address.
  LinkedIn is the contact.

## Code

- No inline scripts: the Content-Security-Policy in `src/layouts/Base.astro` blocks them.
- `src/config/sections.ts` is the only list of sections. Do not repeat it.
- Components style their own markup. Avoid global CSS that reaches into another component.
- Safari counts: browser tests run in Chromium and WebKit.
- Run `npm run verify` before calling a change done (`npm run e2e:docker` runs the browser part without installing
  browsers).
