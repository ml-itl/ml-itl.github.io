import type { Frame, Point } from '../../lib/gp/figure';

/** Follows a mouse or pen over the figure, in the units of its axes. */
export class PointerTracker {
  /** Where the pointer is, or null when it is elsewhere. */
  position: Point | null = null;
  /** Pixels travelled over the figure so far. */
  travelled = 0;
  private last: PointerEvent | null = null;

  constructor(
    private readonly element: HTMLElement,
    private readonly frame: Frame,
  ) {}

  listen(onChange: () => void, signal: AbortSignal) {
    const move = (event: PointerEvent) => {
      // On touch screens dragging is scrolling, which already moves the samples.
      if (event.pointerType === 'touch') return;
      if (this.last) this.travelled += Math.hypot(event.clientX - this.last.clientX, event.clientY - this.last.clientY);
      this.last = event;
      this.position = this.locate(event);
      onChange();
    };
    const leave = () => {
      this.last = this.position = null;
      onChange();
    };
    this.element.addEventListener('pointermove', move, { signal });
    this.element.addEventListener('pointerleave', leave, { signal });
  }

  locate({ clientX, clientY }: MouseEvent): Point {
    const box = this.element.getBoundingClientRect();
    const { x, y } = this.frame;
    return {
      x: x[0] + ((clientX - box.left) / box.width) * (x[1] - x[0]),
      y: y[1] - ((clientY - box.top) / box.height) * (y[1] - y[0]),
    };
  }
}
