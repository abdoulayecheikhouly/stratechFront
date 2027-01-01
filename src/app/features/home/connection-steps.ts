import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { Motion } from '../../shared/motion/motion';

/** Un trait relie les quatre principes de la marque au fil du défilement. */
@Component({
  selector: 'app-connection-steps',
  template: `
    <section class="bg-acier text-white">
      <div class="conteneur py-22 lg:py-30">
        <h2 class="max-w-3xl text-titre">Vos systèmes fonctionnent comme un organisme vivant</h2>
        <div class="relative mt-16">
          <div data-line class="absolute top-0 bottom-0 left-0 w-0.5 origin-top bg-cuivre md:right-0 md:bottom-auto md:h-0.5 md:w-auto md:origin-left"></div>
          <ul class="grid gap-10 pl-8 md:grid-cols-4 md:gap-8 md:pt-8 md:pl-0">
            @for (step of steps; track step.name) {
              <li>
                <h3 class="text-xl">{{ step.name }}</h3>
                <p class="mt-3 max-w-xs">{{ step.text }}</p>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class ConnectionSteps {
  protected readonly steps = [
    { name: 'Connexion', text: 'Relier les sites, les postes et les équipes sur une base stable.' },
    { name: 'Circulation', text: 'Faire passer l’information sans rupture entre vos outils.' },
    { name: 'Centralisation', text: 'Réunir données et traitements dans un noyau cohérent.' },
    { name: 'Distribution', text: 'Rendre chaque service disponible là où il est utile.' },
  ];

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      void motion.run(host, destroyRef, ({ gsap }) => {
        const scrollTrigger = { trigger: host, start: 'top 60%', end: 'center 45%', scrub: 0.5 };
        const media = gsap.matchMedia();
        media.add('(min-width: 768px)', () => {
          gsap.from('[data-line]', { scaleX: 0, ease: 'none', scrollTrigger });
        });
        media.add('(max-width: 767px)', () => {
          gsap.from('[data-line]', { scaleY: 0, ease: 'none', scrollTrigger });
        });
      });
    });
  }
}
