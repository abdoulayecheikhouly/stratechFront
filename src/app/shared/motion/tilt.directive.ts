import { Directive, input, signal } from '@angular/core';

/**
 * Incline une carte vers le pointeur. Les enfants marqués "tilt-front" flottent devant elle,
 * ceux marqués "tilt-zoom" grossissent autour du point survolé.
 */
@Directive({
  selector: '[appTilt]',
  host: {
    class: 'tilt',
    '[style.--tilt-x.deg]': 'x()',
    '[style.--tilt-y.deg]': 'y()',
    '[style.--point-x.%]': 'pointX()',
    '[style.--point-y.%]': 'pointY()',
    '(pointermove)': 'follow($event)',
    '(pointerleave)': 'reset()',
  },
})
export class Tilt {
  readonly tiltMax = input(9);

  protected readonly x = signal(0);
  protected readonly y = signal(0);
  protected readonly pointX = signal(50);
  protected readonly pointY = signal(50);

  protected follow(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return;
    }
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const across = (event.clientX - box.left) / box.width;
    const down = (event.clientY - box.top) / box.height;
    this.y.set((across - 0.5) * 2 * this.tiltMax());
    this.x.set((down - 0.5) * -2 * this.tiltMax());
    this.pointX.set(across * 100);
    this.pointY.set(down * 100);
  }

  /** Le point survolé est conservé : la photo se réduit sur place au lieu de sauter vers le centre. */
  protected reset(): void {
    this.x.set(0);
    this.y.set(0);
  }
}
