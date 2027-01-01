import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { Motion } from './motion';

/**
 * Titre dévoilé ligne par ligne. Équivalent Angular du "Split Text" de React Bits, réécrit avec GSAP :
 * React Bits est réservé à React et ne peut pas être installé ici.
 */
@Directive({ selector: '[appSplitHeading]', host: { 'data-intro': '' } })
export class SplitHeading {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      void motion.run(element, destroyRef, ({ gsap, SplitText }) => {
        SplitText.create(element, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (split) => gsap.from(split.lines, { yPercent: 105, duration: 0.9, stagger: 0.09, ease: 'power4.out' }),
        });
      });
    });
  }
}
