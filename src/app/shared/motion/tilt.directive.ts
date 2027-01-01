import { Directive, signal } from '@angular/core';

const MAX_DEGREES = 9;

/** Incline une carte vers le pointeur. Les enfants marqués "tilt-front" flottent devant elle. */
@Directive({
  selector: '[appTilt]',
  host: {
    class: 'tilt',
    '[style.--tilt-x.deg]': 'x()',
    '[style.--tilt-y.deg]': 'y()',
    '(pointermove)': 'follow($event)',
    '(pointerleave)': 'reset()',
  },
})
export class Tilt {
  protected readonly x = signal(0);
  protected readonly y = signal(0);

  protected follow(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return;
    }
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.y.set(((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_DEGREES);
    this.x.set(((event.clientY - box.top) / box.height - 0.5) * -2 * MAX_DEGREES);
  }

  protected reset(): void {
    this.x.set(0);
    this.y.set(0);
  }
}
