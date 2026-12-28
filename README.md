# ml-itl

The personal site of Michele Liverani, at <https://ml-itl.github.io>. The handle is `ml-itl`, ML in the
loop: HITL (human in the loop) with his initials in place of the H. One ML is the model, the other is the
human who signs it off.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (Node 22.23.4 or later) |
| `npm run dev` | Develop at http://localhost:4321, drafts included |
| `npm test` | Unit tests: everything in `src/lib/` |
| `npm run build` | Build to `dist/` |
| `npm run build:drafts` | Build to `dist-drafts/` with drafts, to test the "writing" section |
| `npm run e2e` | Browser tests of both builds. First time: `npx playwright install --with-deps chromium webkit` |
| `npm run e2e:docker` | The same in a container, with nothing to install but Docker |
| `npm run verify` | Types, unit tests, both builds and browser tests. The same as CI |

## Where to change things

| I want to... | Edit |
| --- | --- |
| Change the handle, address, intro or links | `src/config/site.ts` |
| Add, rename or reorder sections | `src/config/sections.ts`, and `src/pages/index.astro` for a new one |
| Change what a section looks like | Its component in `src/components/sections/` |
| Change the joke about the handle | `src/data/handle.ts` and `src/components/sections/Name.astro` |
| Add a job or degree, or a milestone on the hero figure | `src/data/career.ts` |
| Add an event | `src/data/events.ts` |
| Add a skill | A new file in `src/content/skills/`, in general terms |
| Edit the header of SKILL.md | `src/data/skill.ts` |
| Write a post | Copy `src/content/writing/example.md` and remove `draft: true` |
| Change colors, type or spacing | `src/styles/tokens.css`, then look at `/design` in `npm run dev` |
| Tune the curves (kernel, samples, range) | `src/data/figures.ts` |
| Redraw the car or the pit stop | `src/components/CarDrawing.astro` and `src/components/TowCar.astro` |
| Add a terminal command | `src/lib/terminal/run.ts` and its test |

The "writing" section, its menu link and its sector dot appear with the first published post. If you
rename or remove the example post, update the tests that look for it: `tests/e2e/writing.spec.ts` and
`tests/e2e/site.spec.ts`.

## Architecture

Static HTML built by [Astro](https://astro.build), with no UI framework. Dependencies point one way:

```text
config, data, content     facts: who, what, when
        ↓
lib/                      pure functions and state, no DOM, unit tested
        ↓
elements/                 custom elements that connect lib to the DOM
        ↓
components/, layouts/, pages/
```

`data/figures.ts` and `lib/content.ts` are where facts and code meet: the first borrows types from `lib/`,
the second reads the content.

**The figure.** `lib/gp` is a small Gaussian process library. The server draws the finished figure
into the HTML, so it works without JavaScript. `elements/gp-plot/` then animates it: `gp-plot.ts` is the
element, `pointer.ts` follows the mouse and `renderer.ts` writes to the page. What moves, and how fast, is
in `lib/gp/motion.ts`. Two results make that cheap enough for every frame:

- If `a` and `b` are independent draws from the prior, `a cos θ + b sin θ` is one too. Scrolling and
  moving the pointer change `θ`.
- Matheron's rule turns a prior draw into a posterior draw with one tiny linear solve.

So the curves are real posterior samples at every moment, and a unit test checks their mean and spread.
A new observation arrives with huge noise that shrinks, which is why the band tightens smoothly.

**To reuse the figure,** add an entry to `src/data/figures.ts` and write
`<GpPlot figure="name" label="..." />`.

**The car.** `<TowCar>` wraps sections, and each `<Section>` has a stage in the race: formation lap, start,
sector or pit. The car and the titles it tows are `position: sticky`, so the browser moves them in step with
the scroll; never move them from a scroll handler, that is what makes a page jerky. `elements/tow-car.ts`
only measures the page and flips attributes when a title is dropped or the car parks. `TowCar.astro` styles
the car, `Section.astro` the titles, and `Footer.astro` uses the length that is left over.

**The design rules** live in `src/internal/design.astro`, a page drawn with the real tokens and
components. It opens at `/design` with `npm run dev` and is never part of the public site.

## Deploy

`.github/workflows/site.yml` runs `npm run verify` on every pull request and push. On `main` it then
publishes `dist/` to GitHub Pages. This needs one setting, once: Settings, Pages, Source, GitHub Actions.

GitHub Pages cannot send headers, so the Content-Security-Policy is a `<meta>` tag in
`src/layouts/Base.astro`. It cannot stop other sites from embedding this one; that takes a real header.

To use your own domain, set it under Settings, Pages, and change `url` in `src/config/site.ts`.
