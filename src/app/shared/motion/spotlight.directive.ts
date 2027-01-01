import { Directive, signal } from '@angular/core';

/** Halo qui suit le pointeur, d'après l'idée du "Spotlight Card" de React Bits. Sans effet au tactile. */
@Directive({
  selector: '[appSpotlight]',
  host: {
    class: 'halo',
    '[style.--halo-x]': 'x()',
    '[style.--halo-y]': 'y()',
    '(pointermove)': 'follow($event)',
  },
})
export class Spotlight {
  protected readonly x = signal('50%');
  protected readonly y = signal('50%');

  protected follow(event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.x.set(`${event.clientX - box.left}px`);
    this.y.set(`${event.clientY - box.top}px`);
  }
}
