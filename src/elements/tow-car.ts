import { hook, stateOf, type Title, type Tow } from '../lib/tow/tow';

/** Duration of the pit stop, in milliseconds. */
const PIT_STOP = 2000;
/** The car counts as parked this many pixels early, so rounding never leaves it waiting. */
const PARKING_TOLERANCE = 2;
/** Pixels the page can scroll on after the car has parked. */
const PARKING_SLACK = 6;

const px = (value: number) => `${value}px`;

/**
 * A car tows the title of each section down the lane beside the text, and ends at the pit crew.
 * The movement is CSS position: sticky, so the browser keeps it in step with the scroll.
 * This script only measures the page when it changes size, and flips attributes when something
 * happens: data-towing, data-parked, and data-done on the dot of a finished section.
 *
 * TowCar.astro renders the car, Section.astro the titles. Both read the lengths set here.
 */
export class TowCar extends HTMLElement {
  private car!: HTMLElement;
  private headings: HTMLElement[] = [];
  private dots: HTMLElement[] = [];
  private titles: Title[] = [];
  private tow: Tow = { rope: 0, length: 0 };
  /** The top of the car, relative to this element, is the scroll position plus this. */
  private offset = 0;
  /** The top of the car when it is parked. */
  private park = 0;
  private frame = 0;
  private clockFrame = 0;
  private listeners = new AbortController();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly resized = new ResizeObserver(() => this.measure());

  connectedCallback() {
    this.car = this.querySelector('.car')!;
    this.headings = [...this.querySelectorAll<HTMLElement>('[data-stage] > h2')];
    this.dots = [...this.querySelectorAll<HTMLElement>('.dots i')];
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    addEventListener('scroll', this.schedule, { passive: true, signal });
    addEventListener('resize', this.measure, { signal });
    this.resized.observe(this);
  }

  disconnectedCallback() {
    this.listeners.abort();
    this.resized.disconnect();
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.clockFrame);
    this.frame = this.clockFrame = 0;
  }

  private readonly measure = () => {
    const { top, left } = this.getBoundingClientRect();
    this.titles = this.headings.map((heading) => this.measureTitle(heading, top));
    const first = this.titles[0]!;
    const last = this.titles.at(-1)!;
    const carStyle = getComputedStyle(this.car);
    this.tow = { rope: parseFloat(carStyle.paddingTop), length: this.car.querySelector('svg')!.clientHeight };
    this.park = hook(last, this.tow);

    // Titles differ in length when they stand upright; their ends line up at the rope.
    const tallest = Math.max(...this.titles.map(({ height }) => height));
    this.headings.forEach((heading, i) =>
      heading.parentElement!.style.setProperty('--slack', px(tallest - this.titles[i]!.height)),
    );
    const title = this.headings[0]!.getBoundingClientRect();
    const startLine = this.headings[1]!.parentElement!.getBoundingClientRect().top - top;
    const lengths = {
      '--tallest': tallest,
      '--lane': title.left + title.width / 2 - left,
      '--lane-start': hook(first, this.tow) - this.tow.rope,
      '--lane-end': this.park + this.tow.length,
      '--start-line': startLine,
      '--last-title': last.top,
    };
    for (const [name, value] of Object.entries(lengths)) this.style.setProperty(name, px(value));

    // Setting --tallest moves the car, so its resting place is read only now.
    this.offset = parseFloat(carStyle.top) + this.tow.rope - (top + scrollY);
    this.reportRunout();
    this.toggleAttribute('data-ready', true);
    this.schedule();
  };

  /** Measures the section and its content, which do not move, unlike the sticky title. */
  private measureTitle(heading: HTMLElement, origin: number): Title {
    const section = heading.parentElement!;
    const content = heading.nextElementSibling!;
    const height = heading.offsetHeight;
    const padding = section.clientTop + parseFloat(getComputedStyle(section).paddingTop);
    return {
      top: section.getBoundingClientRect().top + padding - origin,
      height,
      limit: content.getBoundingClientRect().bottom - origin - height,
    };
  }

  /**
   * Tells the footer how much of this element is left on screen once the car parks. The footer
   * fills the rest, so the page can always scroll that far, and hardly further.
   */
  private reportRunout() {
    const parkedAt = this.park - this.offset;
    const bottom = this.getBoundingClientRect().bottom + scrollY;
    document.documentElement.style.setProperty('--tow-runout', px(Math.floor(bottom - parkedAt) - PARKING_SLACK));
  }

  private readonly schedule = () => {
    this.frame ||= requestAnimationFrame(this.update);
  };

  private readonly update = () => {
    this.frame = 0;
    const car = scrollY + this.offset;
    const states = this.titles.map((title) => stateOf(car, title, this.tow));
    // The dots stand for the sections between the first title and the last.
    this.dots.forEach((dot, i) => dot.toggleAttribute('data-done', states[i + 1] === 'done'));

    const parked = car >= this.park - PARKING_TOLERANCE;
    const waiting = states[0] === 'ahead';
    this.toggleAttribute('data-towing', !parked && (waiting || states.includes('hooked')));
    if (parked !== this.hasAttribute('data-parked')) {
      this.toggleAttribute('data-parked', parked);
      this.runClock(parked);
    }
  };

  /** The pit stop clock, on the team radio in Contact.astro. */
  private runClock(running: boolean) {
    const label = this.querySelector('[data-pit-timer]')!;
    const show = (ms: number) => (label.textContent = `Pit stop: ${(ms / 1000).toFixed(2)} s`);
    cancelAnimationFrame(this.clockFrame);
    if (!running) {
      label.textContent = 'Box, box.';
      return;
    }
    const start = this.reducedMotion.matches ? -Infinity : performance.now();
    const tick = () => {
      const elapsed = Math.min(PIT_STOP, performance.now() - start);
      show(elapsed);
      if (elapsed < PIT_STOP) this.clockFrame = requestAnimationFrame(tick);
    };
    tick();
  }
}

customElements.define('tow-car', TowCar);

declare global {
  interface HTMLElementTagNameMap {
    'tow-car': TowCar;
  }
}
