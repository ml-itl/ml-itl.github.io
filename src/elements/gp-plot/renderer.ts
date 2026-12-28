import type { Figure } from '../../data/figures';
import { figurePaths, toPercent } from '../../lib/gp/figure';
import type { Observation, Posterior } from '../../lib/gp/gp';
import { reveal } from '../../lib/gp/intro';

export interface Scene {
  /** Intro progress, from 0 to 1. */
  progress: number;
  posterior: Posterior;
  /** Points placed by the visitor. */
  own: readonly Observation[];
  /** The point being previewed. */
  ghost: (Observation & { strength: number }) | null;
}

/** Writes a scene into the elements that GpPlot.astro rendered. */
export class Renderer {
  private readonly band: SVGPathElement;
  private readonly mean: SVGPathElement;
  private readonly samples: SVGPathElement[];
  private readonly points: HTMLElement[];
  private readonly added: HTMLElement;

  constructor(
    root: HTMLElement,
    private readonly figure: Figure,
    private readonly xs: Float64Array,
  ) {
    this.band = root.querySelector('[data-band]')!;
    this.mean = root.querySelector('[data-mean]')!;
    this.samples = [...root.querySelectorAll<SVGPathElement>('[data-sample]')];
    this.points = [...root.querySelectorAll<HTMLElement>('[data-point]')];
    this.added = root.querySelector('[data-added]')!;
  }

  draw({ progress, posterior, own, ghost }: Scene) {
    const paths = figurePaths(this.xs, posterior, this.figure.frame);
    this.band.setAttribute('d', paths.band);
    this.mean.setAttribute('d', paths.mean);
    this.samples.forEach((path, i) => path.setAttribute('d', paths.samples[i]!));

    const seen = this.points.map((_, i) => reveal(progress, i, this.points.length));
    const latest = seen.findLastIndex((strength) => strength > 0.5);
    this.points.forEach((point, i) => {
      point.style.setProperty('--seen', seen[i]!.toFixed(3));
      point.toggleAttribute('data-latest', i === latest);
    });

    const dots = own.map((point) => this.dot(point, 'own'));
    if (ghost) {
      const dot = this.dot(ghost, 'ghost');
      dot.style.opacity = ghost.strength.toFixed(2);
      dots.push(dot);
    }
    this.added.replaceChildren(...dots);
  }

  private dot({ x, y }: Observation, kind: 'own' | 'ghost') {
    const { frame } = this.figure;
    const dot = document.createElement('span');
    dot.className = `dot ${kind}`;
    dot.style.left = `${toPercent(x, frame.x)}%`;
    dot.style.bottom = `${toPercent(y, frame.y)}%`;
    return dot;
  }
}
