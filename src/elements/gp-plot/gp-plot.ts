import { figures, type Figure, type FigureName } from '../../data/figures';
import { decimalYear } from '../../lib/dates';
import { toPercent, type Point } from '../../lib/gp/figure';
import { GaussianProcess, type Observation } from '../../lib/gp/gp';
import { observe } from '../../lib/gp/intro';
import { Motion } from '../../lib/gp/motion';
import { isClose, place } from '../../lib/gp/visitor';
import { PointerTracker } from './pointer';
import { Renderer } from './renderer';

/** Radians of phase per pixel scrolled, and per pixel the pointer travels over the figure. */
const PHASE_PER_SCROLL = 0.0024;
const PHASE_PER_TRAVEL = 0.002;

/** What the figure shows, sent with every `gp:frame` event. */
export interface GpFrameDetail {
  /** Number of observations. */
  n: number;
  /** How many of them the visitor placed. */
  own: number;
  logMl: number;
}

/**
 * Brings the server-rendered figure to life.
 * - Scrolling, or moving the pointer over the figure, moves the samples.
 * - With data-intro, the observations arrive one by one when the figure is first seen.
 * - With data-interactive, hovering beyond today previews the posterior given a point
 *   under the pointer, and a click keeps that point.
 * Without JavaScript, or with reduced motion, the finished figure stays as rendered.
 */
export class GpPlot extends HTMLElement {
  private figure!: Figure;
  private gp!: GaussianProcess;
  private pointer!: PointerTracker;
  private renderer!: Renderer;
  private motion!: Motion;
  private own: Observation[] = [];
  private visible = false;
  private frame = 0;
  private listeners = new AbortController();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly visibility = new IntersectionObserver(([entry]) => {
    this.visible = entry!.isIntersecting;
    this.schedule();
  });

  connectedCallback() {
    this.figure = figures[this.dataset.figure as FigureName];
    this.gp ??= new GaussianProcess(this.figure.gp);
    this.pointer = new PointerTracker(this, this.figure.frame);
    this.renderer = new Renderer(this, this.figure, this.gp.xs);
    this.motion = new Motion(this.targetPhase(), {
      intro: this.hasAttribute('data-intro') && !this.reducedMotion.matches,
    });

    this.listeners = new AbortController();
    const { signal } = this.listeners;
    addEventListener('scroll', this.schedule, { passive: true, signal });
    addEventListener('resize', this.schedule, { signal });
    this.reducedMotion.addEventListener('change', this.schedule, { signal });
    this.pointer.listen(this.schedule, signal);
    if (this.interactive) this.addEventListener('click', this.keep, { signal });
    this.visibility.observe(this);

    this.style.setProperty('--today', `${toPercent(this.today(), this.figure.frame.x)}%`);
    this.draw();
    this.dataset.ready = '';
  }

  disconnectedCallback() {
    this.listeners.abort();
    this.visibility.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Draws new functions from the prior. */
  resample() {
    this.gp.reseed((Math.random() * 2 ** 32) >>> 0);
    this.draw();
  }

  /** Adds a visitor's point. Points in the past are ignored: it is already observed. */
  observe(point: Point) {
    if (point.x <= this.today()) return;
    this.own = place(this.own, point, this.today());
    this.motion.preview.strength = 0;
    this.pointer.position = null;
    this.draw();
  }

  /** Removes the visitor's points. */
  clear() {
    this.own = [];
    this.draw();
  }

  private get interactive() {
    return this.hasAttribute('data-interactive');
  }

  private today() {
    return decimalYear(new Date());
  }

  private targetPhase() {
    return this.reducedMotion.matches
      ? 0
      : scrollY * PHASE_PER_SCROLL + this.pointer.travelled * PHASE_PER_TRAVEL;
  }

  /** The point that a click would add, if any. Close to one already placed, a click moves that one. */
  private previewed(): Point | null {
    const { position } = this.pointer;
    if (!this.interactive || !position || position.x <= this.today()) return null;
    return this.own.some((point) => isClose(point, position)) ? null : position;
  }

  private readonly keep = (event: MouseEvent) => this.observe(this.pointer.locate(event));

  private readonly schedule = () => {
    if (this.visible) this.frame ||= requestAnimationFrame(this.tick);
  };

  private readonly tick = (now: number) => {
    this.frame = 0;
    const settled = this.motion.step(now, {
      phase: this.targetPhase(),
      preview: this.previewed(),
      still: this.reducedMotion.matches,
    });
    this.draw();
    if (!settled) this.schedule();
  };

  private draw() {
    const { progress, phase, preview } = this.motion;
    const seen = observe(this.figure.points, progress);
    const added = place(this.own, preview, this.today(), preview.strength);
    const ghost = preview.strength > 0 ? { ...added.at(-1)!, strength: preview.strength } : null;
    const own = ghost ? added.slice(0, -1) : added;
    const posterior = this.gp.posterior([...seen, ...added], phase);

    this.renderer.draw({ progress, posterior, own, ghost });
    this.toggleAttribute('data-previewing', this.previewed() !== null);
    const detail: GpFrameDetail = { n: seen.length + added.length, own: this.own.length, logMl: posterior.logMl };
    this.dispatchEvent(new CustomEvent('gp:frame', { detail }));
  }
}

customElements.define('gp-plot', GpPlot);

declare global {
  interface HTMLElementTagNameMap {
    'gp-plot': GpPlot;
  }
  interface HTMLElementEventMap {
    'gp:frame': CustomEvent<GpFrameDetail>;
  }
}
