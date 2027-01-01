import { afterNextRender, Component, DestroyRef, ElementRef, inject, input } from '@angular/core';
import { Motion } from '../motion/motion';
import { ROOTS_PATH } from './brand-paths';

let nextId = 0;

/**
 * Le symbole de la marque, qui pousse depuis son tronc : au chargement ("load"), ou au fil du
 * défilement ("scroll"). Sa couleur est celle du texte (currentColor).
 */
@Component({
  selector: 'app-roots',
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 361.6 633.1" class="block h-full w-auto">
      <clipPath [attr.id]="clipId"><circle cx="325" cy="300" r="480" /></clipPath>
      <path [attr.d]="path" fill="currentColor" [attr.clip-path]="'url(#' + clipId + ')'" />
    </svg>
  `,
})
export class Roots {
  readonly grow = input<'load' | 'scroll' | 'none'>('none');

  protected readonly path = ROOTS_PATH;
  protected readonly clipId = `racines-${nextId++}`;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const mode = this.grow();
      if (mode === 'none') {
        return;
      }
      void motion.run(host, destroyRef, ({ gsap }) => {
        gsap.fromTo(
          host.querySelector('circle'),
          { attr: { r: 0 } },
          mode === 'load'
            ? { attr: { r: 480 }, duration: 2.2, ease: 'power2.inOut' }
            : {
                attr: { r: 480 },
                ease: 'none',
                scrollTrigger: { trigger: host, start: 'top 85%', end: 'bottom 75%', scrub: 0.6 },
              },
        );
      });
    });
  }
}
